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

type CaseSubmittedProps = {
  branding: EmailBranding
  /** Absoluter Link ins Praxis-Portal (/t/{slug}/physician). */
  dashboardUrl: string
}

export const CaseSubmitted = ({
  branding,
  dashboardUrl,
}: CaseSubmittedProps) => (
  <Layout branding={branding}>
    <Section className="bg-white">
      <Container className="max-w-[343px] px-2">
        <Logo branding={branding} />
        <Row>
          <Column align="center">
            <Img
              src={getLocalImageSrc("letter-open.png")}
              alt="Geöffneter Briefumschlag mit einem Brief darin"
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
            Sie haben einen neuen Fall
          </Heading>
          <Text className="text-neutral-500 text-base text-center">
            Melden Sie sich im Praxis-Portal von {branding.name} an, um den Fall
            zu sehen.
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

CaseSubmitted.PreviewProps = {
  branding: PREVIEW_BRANDING,
  dashboardUrl: "https://example.com/t/praxis-muster/physician",
} as CaseSubmittedProps

export default CaseSubmitted
