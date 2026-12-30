import { Editor } from "../../../products";
export default async function Edit({ params }) {
  return <Editor id={(await params).id} />;
}
