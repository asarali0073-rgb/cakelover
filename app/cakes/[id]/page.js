import { Product } from "../../catalog";
export default async function Page({ params }) {
  return <Product id={(await params).id} />;
}
