import { Column, Img, Row, Text } from "@react-email/components"
import { isRasterImageUrl } from "@/lib/branding"
import { EmailBranding } from "../lib/branding"

/**
 * Logo der Praxis. Viele E-Mail-Clients zeigen kein SVG/WebP — dann (oder
 * ohne Logo) steht stattdessen der Praxisname.
 */
const Logo: React.FC<{ branding: EmailBranding }> = ({ branding }) => {
  return (
    <Row className="my-8">
      <Column align="center">
        {isRasterImageUrl(branding.logoUrl) ? (
          <Img
            src={branding.logoUrl!}
            alt={`Logo ${branding.name}`}
            height={62}
            className="max-w-[240px] h-[62px] w-auto object-contain"
          />
        ) : (
          <Text className="m-0 text-2xl font-semibold text-neutral-800">
            {branding.name}
          </Text>
        )}
      </Column>
    </Row>
  )
}

export default Logo
