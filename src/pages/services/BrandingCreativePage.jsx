import { SERVICES } from "../../data.js";
import ServicePageLayout from "../../components/ServicePageLayout.jsx";

const service = SERVICES.find((item) => item.title === "Branding & Creative");

export default function BrandingCreativePage() {
  return <ServicePageLayout service={service} />;
}
