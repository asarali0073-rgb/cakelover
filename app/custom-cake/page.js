import { CustomOrder } from "../checkout";
export default async function Custom({ searchParams }) {
  const { occasion, design, category } = await searchParams;
  return (
    <CustomOrder
      occasion={typeof occasion === "string" ? occasion : ""}
      design={typeof design === "string" ? design : ""}
      category={typeof category === "string" ? category : ""}
    />
  );
}
