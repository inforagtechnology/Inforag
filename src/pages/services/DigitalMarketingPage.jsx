import { SERVICES } from "../../data.js";
import ServicePageLayout from "../../components/ServicePageLayout.jsx";

const service = SERVICES.find((item) => item.title === "Digital Marketing");

export default function DigitalMarketingPage() {
  return <ServicePageLayout service={service} />;
}
