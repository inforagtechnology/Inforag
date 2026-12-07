import { SERVICES } from "../../data.js";
import ServicePageLayout from "../../components/ServicePageLayout.jsx";

const service = SERVICES.find((item) => item.title === "AI Automation");

export default function AIAutomationPage() {
  return <ServicePageLayout service={service} />;
}
