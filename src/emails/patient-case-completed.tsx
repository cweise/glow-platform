import {
  Button,
  Column,
  Container,
  Heading,
  Img,
  Row,
  Section,
  Text,
} from "@react-email/components"
import Logo from "./components/logo"
import Layout from "./components/layout"
import { button } from "./lib/classes"
import { getLocalImageSrc } from "./lib/utils"
import {
  brandButtonStyle,
  EmailBranding,
  PREVIEW_BRANDING,
} from "./lib/branding"

type PatientCaseCompletedProps = {
  branding: EmailBranding
  /** Absoluter Link ins Patienten-Dashboard der Praxis (/t/{slug}). */
  dashboardUrl: string
}

export const PatientCaseCompleted = ({
  branding,
  dashboardUrl,
}: PatientCaseCompletedProps) => (
  <Layout branding={branding}>
    <Section className="bg-white">
      <Container className="max-w-[343px] px-2">
        <Logo branding={branding} />
        <Row>
          <Column align="center">
            <Img
              src={getLocalImageSrc("clipboard-sheet.png")}
              alt="Klemmbrett mit einem Blatt Papier"
              width={343}
              height={266}
              className="max-w-full object-contain h-fit"
            />
          </Column>
        </Row>
        <Section>
          <Heading
            as="h1"
            className="text-neutral-600 text-xl text-center mt-8 font-semibold"
          >
            Ein(e) Ärztin/Arzt hat auf Ihre Anfrage geantwortet
          </Heading>
          <Text className="text-neutral-500 text-base text-center">
            Melden Sie sich im Patientenportal von {branding.name} an, um die
            Antwort zu lesen.
          </Text>
          <Row className="mt-6 mb-10">
            <Column align="center">
              <Button
                href={dashboardUrl}
                className={button.default}
                style={brandButtonStyle(branding)}
              >
                Zum Dashboard
              </Button>
            </Column>
          </Row>
        </Section>
      </Container>
    </Section>
  </Layout>
)

PatientCaseCompleted.PreviewProps = {
  branding: PREVIEW_BRANDING,
  dashboardUrl: "https://example.com/t/praxis-muster",
} as PatientCaseCompletedProps

export default PatientCaseCompleted
