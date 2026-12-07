import { SERVICES } from "../../data.js";
import ServicePageLayout from "../../components/ServicePageLayout.jsx";

const service = SERVICES.find((item) => item.title === "SEO & Content Marketing");

export default function SEOContentMarketingPage() {
  return <ServicePageLayout service={service} />;
}
