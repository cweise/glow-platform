import "dotenv/config"

import {
  Body,
  Container,
  Font,
  Head,
  Hr,
  Html,
  Section,
  Tailwind,
  Text,
} from "@react-email/components"
import { PLATFORM_NAME } from "@/lib/branding"
import { EmailBranding } from "../lib/branding"
import Logo from "./logo"

const Layout: React.FC<{
  branding: EmailBranding
  children: React.ReactNode
}> = ({ branding, children }) => {
  return (
    <Html lang="de">
      <Head>
        <Font
          fontFamily="Plus Jakarta Sans"
          fallbackFontFamily="sans-serif"
          webFont={{
            url: "https://fonts.gstatic.com/s/plusjakartasans/v11/LDIbaomQNQcsA88c7O9yZ4KMCoOg4IA6-91aHEjcWuA_qU79TR_VMq2oRsWk.woff2",
            format: "woff2",
          }}
          fontWeight={400}
          fontStyle="normal"
        />
        <Font
          fontFamily="Plus Jakarta Sans"
          fallbackFontFamily="sans-serif"
          webFont={{
            url: "https://fonts.gstatic.com/s/plusjakartasans/v11/LDIbaomQNQcsA88c7O9yZ4KMCoOg4IA6-91aHEjcWuA_d0n9Qx_VMq2oRsWk0Fs.woff2",
            format: "woff2",
          }}
          fontWeight={600}
          fontStyle="normal"
        />
      </Head>
      <Tailwind
        config={{
          theme: {
            extend: {
              fontSize: {
                xs: ["12px", { lineHeight: "16px" }],
                sm: ["14px", { lineHeight: "20px" }],
                base: ["16px", { lineHeight: "24px" }],
                lg: ["18px", { lineHeight: "28px" }],
                xl: ["20px", { lineHeight: "28px" }],
                "2xl": ["24px", { lineHeight: "32px" }],
                "3xl": ["30px", { lineHeight: "36px" }],
                "4xl": ["36px", { lineHeight: "36px" }],
                "5xl": ["48px", { lineHeight: "1" }],
                "6xl": ["60px", { lineHeight: "1" }],
                "7xl": ["72px", { lineHeight: "1" }],
                "8xl": ["96px", { lineHeight: "1" }],
                "9xl": ["144px", { lineHeight: "1" }],
              },
              spacing: {
                px: "1px",
                0: "0",
                0.5: "2px",
                1: "4px",
                1.5: "6px",
                2: "8px",
                2.5: "10px",
                3: "12px",
                3.5: "14px",
                4: "16px",
                5: "20px",
                6: "24px",
                7: "28px",
                8: "32px",
                9: "36px",
                10: "40px",
                11: "44px",
                12: "48px",
                14: "56px",
                16: "64px",
                20: "80px",
                24: "96px",
                28: "112px",
                32: "128px",
                36: "144px",
                40: "160px",
                44: "176px",
                48: "192px",
                52: "208px",
                56: "224px",
                60: "240px",
                64: "256px",
                72: "288px",
                80: "320px",
                96: "384px",
              },
              colors: {
                neutral: {
                  25: "#fcfdfd",
                  50: "#f6f8f9",
                  100: "#ebeff3",
                  200: "#d3dbe4",
                  300: "#acbdcd",
                  400: "#7e9ab2",
                  500: "#56728b",
                  600: "#4a647f",
                  700: "#3d5167",
                  800: "#354657",
                  900: "#303c4a",
                  950: "#202731",
                },
              },
            },
          },
        }}
      >
        <Body className="bg-neutral-100 m-0">
          {children}
          <Section>
            <Container className="max-w-[343px] px-2">
              <Logo branding={branding} />
              <Hr className="!border-t-neutral-500" />
              <Text className="text-center text-neutral-600 text-xs">
                Bei Fragen erreichen Sie {branding.name}
                {branding.contactEmail ? ` unter ${branding.contactEmail}` : ""}
                {branding.contactPhone
                  ? ` oder telefonisch unter ${branding.contactPhone}`
                  : ""}
                .
              </Text>
              <Text className="text-neutral-600 text-center text-xs">
                © {new Date().getFullYear()} {branding.name} · Bereitgestellt
                über die {PLATFORM_NAME}-Plattform
              </Text>
            </Container>
          </Section>
        </Body>
      </Tailwind>
    </Html>
  )
}

export default Layout
