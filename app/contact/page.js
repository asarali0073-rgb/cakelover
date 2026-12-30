import { Contact, Button } from "../store";

export default function Page() {
  return (
    <section className="wrap page split">
      <div>
        <h1>Contact Us</h1>
        <Contact />
      </div>
      <aside>
        <h3>Order enquiries</h3>
        <p>Share your cake design and preferred delivery date.</p>
        <Button href="/custom-cake">Custom Cake</Button>
      </aside>
    </section>
  );
}
