import { NextRequest, NextResponse } from "next/server"
import {
  renderToBuffer,
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from "@react-pdf/renderer"
import { firestore } from "@/lib/firebase-admin"
import { verifySession } from "@/lib/session"
import { AUTH_ROLES } from "@/lib/constants"
import { Case } from "@/lib/types/firestore"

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
})

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await verifySession()
  if (
    !session ||
    (session.role !== AUTH_ROLES.physician &&
      session.role !== AUTH_ROLES.assistant)
  ) {
    return new NextResponse("Unauthorized", { status: 401 })
  }

  const { id } = await params
  const caseDocs = await firestore
    .collectionGroup("cases")
    .where("id", "==", id)
    .get()

  const caseDoc = caseDocs.docs[0]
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

  const { recommendedAction } = caseData.answer

  const doc = (
    <Document>
      <Page size="A4" style={styles.page}>
        <View>
          <Text style={styles.body}>{recommendedAction}</Text>
        </View>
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
