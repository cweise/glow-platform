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

type PatientCaseCompletedProps = object

export const PatientCaseCompleted = ({}: PatientCaseCompletedProps) => (
  <Layout>
    <Section className="bg-white">
      <Container className="max-w-[343px] px-2">
        <Logo />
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
            Sie müssen sich bei GlowAdvice einloggen, um alle neuen Nachrichten
            zu sehen
          </Text>
          <Row className="mt-6 mb-10">
            <Column align="center">
              <Button href="https://glow-advice.com" className={button.default}>
                Zum Dashboard
              </Button>
            </Column>
          </Row>
        </Section>
      </Container>
    </Section>
  </Layout>
)

PatientCaseCompleted.PreviewProps = {} as PatientCaseCompletedProps

export default PatientCaseCompleted
