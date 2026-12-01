const FIELDS = ["org", "site", "line", "logoUrl", "extraLabel", "extraUrl", "foot", "name", "role", "email", "phone", "layout", "size", "accent", "nameColor", "cardBg"]

    const SIZES = {
      compact: { w: 440, body: 12, name: 15, logo: 96, rule: 3, gap: 8, pad: "11px 14px 12px" },
      large: { w: 600, body: 13, name: 17, logo: 130, rule: 4, gap: 12, pad: "16px 20px 18px" },
    }

    const $ = (id) => document.getElementById(id)
    const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
    // colours come from <input type=color>, but a saved value could be anything
    const hex = (v, fallback) => (/^#[0-9a-f]{6}$/i.test(v) ? v : fallback)
    // only web addresses become links or pictures; anything else (javascript:, data:) is dropped
    const url = (v) => {
      v = v.trim()
      if (!v) return ""
      if (!/^[a-z][a-z0-9+.-]*:/i.test(v)) v = "https://" + v
      return /^https?:\/\//i.test(v) ? v : ""
    }
    const shown = (u) => u.replace(/^https?:\/\//i, "").replace(/\/$/, "")

    const build = () => {
      const v = Object.fromEntries(FIELDS.map((id) => [id, $(id).value]))
      const org = esc(v.org.trim())
      const name = esc(v.name.trim() || "Your name")
      const role = esc(v.role.trim())
      const mail = esc(v.email.trim())
      const phone = esc(v.phone.trim())
      const accent = hex(v.accent, "#673AB7")
      const nameColor = hex(v.nameColor, "#111827")
      const cardBg = hex(v.cardBg, "#f3f4f6")
      const site = url(v.site)
      const extra = url(v.extraUrl)
      const extraLabel = esc(v.extraLabel.trim() || (extra ? shown(extra) : ""))
      const logo = url(v.logoUrl)
      const line = esc(v.line.trim())
      const foot = esc(v.foot.trim())
      const s = SIZES[v.size] || SIZES.compact
      // a picture layout with no picture falls back to plain
      const layout = logo || v.layout === "plain" ? v.layout : "plain"

      const link = (href, text) => `<a href="${esc(href)}" style="color:${nameColor};text-decoration:none">${text}</a>`
      const contact = [
        site ? link(site, esc(shown(site))) : "",
        mail ? link("mailto:" + v.email.trim(), mail) : "",
        phone,
        extra ? link(extra, extraLabel) : "",
      ].filter(Boolean).join('<span style="color:#9ca3af"> · </span>')

      const roleLine = [role, org].filter(Boolean).join(" · ")
      const open = `<table cellpadding="0" cellspacing="0" border="0" width="${s.w}" style="border-collapse:collapse;width:${s.w}px;max-width:100%;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#374151;font-size:${s.body}px;line-height:1.45">`
      const lines = `<div style="font-size:${s.name}px;font-weight:700;color:${nameColor}">${name}</div>
        ${roleLine ? `<div style="color:#6b7280;padding-top:1px">${roleLine}</div>` : ""}
        ${line ? `<div style="padding-top:${s.gap}px">${line}</div>` : ""}
        ${contact ? `<div style="padding-top:${Math.round(s.gap / 2)}px">${contact}</div>` : ""}
        ${foot ? `<div style="font-size:${s.body - 1}px;color:#9ca3af;padding-top:${s.gap}px">${foot}</div>` : ""}`
      const img = (w) => `<img src="${esc(logo)}" width="${w}" alt="${org}" style="display:block;border:0;outline:none;height:auto;max-width:${w}px">`

      // logo beside the text, with an accent rule between them
      if (layout === "logo") {
        return `${open}
  <tr>
    <td width="${s.logo}" style="width:${s.logo}px;padding-right:16px;vertical-align:top">
      ${site ? `<a href="${esc(site)}">${img(s.logo)}</a>` : img(s.logo)}
    </td>
    <td style="vertical-align:top;border-left:3px solid ${accent};padding-left:16px">
      ${lines}
    </td>
  </tr>
</table>`
      }

      if (layout === "plain") {
        return `${open}
  <tr>
    <td style="border-left:3px solid ${accent};padding-left:14px">
      ${lines}
    </td>
  </tr>
</table>`
      }

      // card: text on a coloured panel, logo on its right edge
      const lw = Math.round(s.logo * 0.7)
      return `${open}
  <tr>
    <td bgcolor="${cardBg}" style="background-color:${cardBg};border-bottom:${s.rule}px solid ${accent};padding:${s.pad}">
      <table cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse:collapse">
        <tr>
          <td style="vertical-align:top">${lines}</td>
          <td width="${lw}" style="width:${lw}px;vertical-align:middle;padding-left:12px">${img(lw)}</td>
        </tr>
      </table>
    </td>
  </tr>
</table>`
    }

    // remember what people typed, in this browser only
    const KEY = "signature-maker-v1"
    const load = () => {
      try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch { return {} }
    }
    const save = () => {
      try { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(FIELDS.map((id) => [id, $(id).value])))) } catch { }
    }

    const saved = load()
    for (const id of FIELDS) if (typeof saved[id] === "string") $(id).value = saved[id]

    const render = () => {
      const html = build()
      $("sig").innerHTML = html
      $("html").value = html
      save()
    }
    FIELDS.forEach((id) => $(id).addEventListener("input", render))
    render()

    const say = (msg) => {
      $("said").textContent = msg
      setTimeout(() => ($("said").textContent = ""), 3000)
    }

    $("copy").addEventListener("click", async () => {
      const html = build()
      try {
        await navigator.clipboard.write([
          new ClipboardItem({
            "text/html": new Blob([html], { type: "text/html" }),
            "text/plain": new Blob([$("sig").innerText], { type: "text/plain" }),
          }),
        ])
        say("Copied. Now paste it into your email settings.")
      } catch {
        // Safari or anything without the async clipboard: select and copy by hand
        const r = document.createRange()
        r.selectNodeContents($("sig"))
        const sel = getSelection()
        sel.removeAllRanges()
        sel.addRange(r)
        say(document.execCommand("copy") ? "Copied. Now paste it into your email settings." : "Press Ctrl or ⌘ + C now.")
      }
    })

    $("showhtml").addEventListener("click", () => {
      $("html").hidden = !$("html").hidden
      if (!$("html").hidden) $("html").select()
    })

    $("reset").addEventListener("click", () => {
      if (!confirm("Clear everything you typed?")) return
      try { localStorage.removeItem(KEY) } catch { }
      location.reload()
    })