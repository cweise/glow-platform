import {
  Button,
  Column,
  Container,
  Heading,
  Row,
  Section,
  Text,
} from "@react-email/components"
import Logo from "./components/logo"
import Layout from "./components/layout"
import { button } from "./lib/classes"

type TeamInvitationProps = {
  practiceName: string
  /** Firebase-Link, über den das eigene Passwort gesetzt wird. */
  actionUrl: string
}

export const TeamInvitation = ({
  practiceName,
  actionUrl,
}: TeamInvitationProps) => (
  <Layout>
    <Section className="bg-white">
      <Container className="max-w-[343px] px-2">
        <Logo />
        <Section>
          <Heading
            as="h1"
            className="mt-8 text-center text-xl font-semibold text-neutral-600"
          >
            Willkommen im Team
          </Heading>
          <Text className="text-center text-base text-neutral-500">
            {practiceName} hat Sie zur Mitarbeit auf Glow Advice eingeladen.
            Vergeben Sie zunächst Ihr Passwort, danach können Sie sich anmelden.
          </Text>
          <Row className="mt-6 mb-10">
            <Column align="center">
              <Button href={actionUrl} className={button.default}>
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
  practiceName: "Praxis Muster",
  actionUrl: "https://example.com",
} as TeamInvitationProps

export default TeamInvitation
