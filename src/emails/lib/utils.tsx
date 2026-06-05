export const getLocalImageSrc = (image: string) => {
  return `${process.env.NEXT_PUBLIC_SITE_URL}/emails/${image}`
}
