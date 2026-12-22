import { contact, profile } from "@content/data";
import { CopyEmail } from "@/components/ui/CopyEmail";
import { Letters } from "./Letters";

/** Last path segment of a profile URL, e.g. github.com/techatanu -> techatanu. */
const handle = (url: string) => new URL(url).pathname.split("/").filter(Boolean).pop();

export function Contact() {
  const [github, linkedin] = contact.links;
  const rows = [
    { label: contact.emailLabel, href: `mailto:${profile.email}`, detail: profile.email, tone: "a1" },
    { ...github, detail: handle(github.href), tone: "a4", external: true },
    { ...linkedin, detail: handle(linkedin.href), tone: "a2", external: true },
  ];
  return (
    <section id="contact" aria-labelledby="contact-title" className="contact" data-trail="">
      <div className="wrap">
        <h2 id="contact-title" className="hello" data-reveal="">
          <Letters text={contact.heading} />
        </h2>
        <p className="contact-line">{contact.body}</p>
        <CopyEmail email={profile.email} label={contact.copyLabel} copiedLabel={contact.copiedLabel} />
        <ul className="rows">
          {rows.map((row) => (
            <li key={row.label}>
              <a
                href={row.href}
                data-tone={row.tone}
                {...("external" in row ? { target: "_blank", rel: "noreferrer" } : { "data-cursor": "say hi" })}
              >
                <span className="row-name">{row.label}</span>
                <span className="row-detail">
                  {row.detail} <span aria-hidden="true">→</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <footer className="foot">
        <p>
          © {new Date().getFullYear()} {profile.name}
        </p>
        <a href="#home">{contact.footer.top}</a>
        <a href={contact.footer.creditHref} target="_blank" rel="noreferrer" className="credit">
          {contact.footer.credit}
        </a>
      </footer>
    </section>
  );
}
