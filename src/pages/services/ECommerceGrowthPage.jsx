import { SERVICES } from "../../data.js";
import ServicePageLayout from "../../components/ServicePageLayout.jsx";

const service = SERVICES.find((item) => item.title === "E-Commerce Growth");

export default function ECommerceGrowthPage() {
  return <ServicePageLayout service={service} />;
}
