import { Column, Img, Row } from "@react-email/components"
import { getLocalImageSrc } from "../lib/utils"

const Logo = () => {
  return (
    <Row className="my-8">
      <Column align="center">
        <Img
          src={getLocalImageSrc("/logo.png")}
          alt="Glow Advice Logo"
          width={194}
          height={62}
        />
      </Column>
    </Row>
  )
}

export default Logo
