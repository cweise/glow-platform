import { NextRequest, NextResponse } from "next/server"
import {
  renderToBuffer,
  Document,
  Page,
  Text,
  View,
  Image,
  StyleSheet,
} from "@react-pdf/renderer"
import { verifySession } from "@/lib/session"
import { findCaseForTenant, getTenantById, isStaffRole } from "@/lib/tenant"
import { Case } from "@/lib/types/firestore"
import {
  isRasterImageUrl,
  isTenantBrandingAssetUrl,
  TenantBranding,
  toTenantBranding,
} from "@/lib/branding"

/**
 * Logo als Buffer vorladen. @react-pdf kann nur PNG/JPG; schlägt der Abruf
 * fehl, entsteht das PDF ohne Logo statt gar nicht.
 */
const loadLogo = async (branding: TenantBranding, tenantId: string) => {
  if (!branding.logoUrl || !isRasterImageUrl(branding.logoUrl)) return null
  if (!isTenantBrandingAssetUrl(branding.logoUrl, tenantId)) return null
  try {
    const res = await fetch(branding.logoUrl, {
      redirect: "error",
      signal: AbortSignal.timeout(5000),
    })
    if (!res.ok) return null
    const type = res.headers.get("content-type") ?? ""
    if (!/image\/(png|jpe?g)/.test(type)) return null
    if (Number(res.headers.get("content-length") ?? 0) > 5 * 1024 * 1024) {
      return null
    }
    return Buffer.from(await res.arrayBuffer())
  } catch (err) {
    console.error("PDF-Logo konnte nicht geladen werden", err)
    return null
  }
}

const formatDate = (date: Date) =>
  new Intl.DateTimeFormat("de-DE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date)

const styles = StyleSheet.create({
  page: {
    padding: 48,
    fontFamily: "Helvetica",
    fontSize: 11,
    color: "#111111",
    lineHeight: 1.6,
  },
  title: {
    fontSize: 20,
    fontFamily: "Helvetica-Bold",
    marginBottom: 24,
  },
  label: {
    fontSize: 9,
    color: "#6b7280",
    fontFamily: "Helvetica-Bold",
    marginBottom: 4,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  body: {
    fontSize: 11,
    color: "#111111",
    lineHeight: 1.6,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 12,
    marginBottom: 24,
    borderBottomWidth: 2,
  },
  logo: {
    maxHeight: 48,
    maxWidth: 180,
    objectFit: "contain",
    objectPosition: "left",
  },
  practiceName: {
    fontSize: 16,
    fontFamily: "Helvetica-Bold",
  },
  meta: {
    fontSize: 9,
    color: "#6b7280",
    textAlign: "right",
  },
  footer: {
    position: "absolute",
    bottom: 24,
    left: 48,
    right: 48,
    fontSize: 8,
    color: "#6b7280",
    textAlign: "center",
    borderTopWidth: 0.5,
    borderTopColor: "#d1d5db",
    paddingTop: 6,
  },
})

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await verifySession()
  if (!session || !isStaffRole(session.role) || !session.tenantId) {
    return new NextResponse("Unauthorized", { status: 401 })
  }

  // Diese Route liegt außerhalb von /t/{slug} — der Mandant kommt daher aus
  // dem tenantId-Claim. Fälle anderer Praxen sind nicht abrufbar.
  const { id } = await params
  const caseDoc = await findCaseForTenant(session.tenantId, id)
  if (!caseDoc?.exists) {
    return new NextResponse("Not Found", { status: 404 })
  }

  const caseData = caseDoc.data() as Case

  if (caseData.status !== "completed") {
    return new NextResponse("Case not completed yet", { status: 400 })
  }

  if (!caseData.answer) {
    return new NextResponse("Case missing answer", { status: 500 })
  }

  const { recommendedAction, title } = caseData.answer

  const tenant = await getTenantById(session.tenantId)
  if (!tenant) {
    return new NextResponse("Tenant not found", { status: 404 })
  }
  const branding = toTenantBranding(tenant)
  const logo = await loadLogo(branding, tenant.id)
  const answeredAt = caseData.answer.createdAt?.toDate?.() ?? new Date()
  const contact = [branding.contactPhone, branding.contactEmail]
    .filter(Boolean)
    .join(" · ")

  const doc = (
    <Document title={title || `Fall ${id}`} author={branding.name}>
      <Page size="A4" style={{ ...styles.page, paddingBottom: 72 }}>
        <View
          style={{ ...styles.header, borderBottomColor: branding.primaryColor }}
          fixed
        >
          {logo ? (
            // eslint-disable-next-line jsx-a11y/alt-text -- @react-pdf kennt kein alt
            <Image src={logo} style={styles.logo} />
          ) : (
            <Text
              style={{ ...styles.practiceName, color: branding.primaryColor }}
            >
              {branding.name}
            </Text>
          )}
          <View>
            <Text style={styles.meta}>{caseData.patient.name}</Text>
            <Text style={styles.meta}>{formatDate(answeredAt)}</Text>
          </View>
        </View>
        {title ? <Text style={styles.title}>{title}</Text> : null}
        <View>
          <Text style={styles.body}>{recommendedAction}</Text>
        </View>
        <Text style={styles.footer} fixed>
          {branding.name}
          {contact ? ` · ${contact}` : ""}
        </Text>
      </Page>
    </Document>
  )

  const buffer = await renderToBuffer(doc)

  return new NextResponse(buffer.buffer as ArrayBuffer, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="fall-${id}.pdf"`,
    },
  })
}
