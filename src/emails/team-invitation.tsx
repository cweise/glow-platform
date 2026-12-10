import {
  Button,
  Column,
  Container,
  Heading,
  Row,
  Section,
  Text,
} from "@react-email/components"
import { PLATFORM_NAME } from "@/lib/branding"
import Logo from "./components/logo"
import Layout from "./components/layout"
import { button } from "./lib/classes"
import {
  brandButtonStyle,
  EmailBranding,
  PREVIEW_BRANDING,
} from "./lib/branding"

type TeamInvitationProps = {
  branding: EmailBranding
  /** Firebase-Link, über den das eigene Passwort gesetzt wird. */
  actionUrl: string
}

export const TeamInvitation = ({
  branding,
  actionUrl,
}: TeamInvitationProps) => (
  <Layout branding={branding}>
    <Section className="bg-white">
      <Container className="max-w-[343px] px-2">
        <Logo branding={branding} />
        <Section>
          <Heading
            as="h1"
            className="mt-8 text-center text-xl font-semibold text-neutral-600"
          >
            Willkommen im Team
          </Heading>
          <Text className="text-center text-base text-neutral-500">
            {branding.name} hat Sie zur Mitarbeit auf der {PLATFORM_NAME}
            -Plattform eingeladen. Vergeben Sie zunächst Ihr Passwort, danach
            können Sie sich anmelden.
          </Text>
          <Row className="mt-6 mb-10">
            <Column align="center">
              <Button
                href={actionUrl}
                className={button.default}
                style={brandButtonStyle(branding)}
              >
                Passwort vergeben
              </Button>
            </Column>
          </Row>
        </Section>
      </Container>
    </Section>
  </Layout>
)

TeamInvitation.PreviewProps = {
  branding: PREVIEW_BRANDING,
  actionUrl: "https://example.com",
} as TeamInvitationProps

export default TeamInvitation
