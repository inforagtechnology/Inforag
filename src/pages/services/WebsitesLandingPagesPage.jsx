import { SERVICES } from "../../data.js";
import ServicePageLayout from "../../components/ServicePageLayout.jsx";

const service = SERVICES.find((item) => item.title === "Websites & Landing Pages");

export default function WebsitesLandingPagesPage() {
  return <ServicePageLayout service={service} />;
}
