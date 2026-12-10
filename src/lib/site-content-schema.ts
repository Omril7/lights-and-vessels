import type { ComponentType } from "react";
import {
  SparklesIcon,
  UserIcon,
  GlobeAltIcon,
  Cog6ToothIcon,
  MegaphoneIcon,
  TruckIcon,
  EnvelopeIcon,
} from "@heroicons/react/24/outline";

/**
 * Site-content editor schema: which editable keys exist, how they're grouped
 * (one admin screen per site page), and the plain-language hints the admin
 * sees. Shared by the overview page, the editor, and the sidebar.
 */

export type FieldKind =
  | "text"
  | "bilingual_text"
  | "bilingual_textarea"
  | "richtext"
  | "url"
  | "image"
  | "image-list"
  | "testimonials"
  | "social-links"
  | "toggle";

export type ContentField = {
  key: string;
  label: string;
  label_en?: string;
  /** Where this shows up on the site — always shown under the label. */
  where?: string;
  /** What happens when the field is left empty. */
  ifEmpty?: string;
  /** Extra guidance (format, tips). */
  help?: string;
  placeholder?: string;
  /** Recommended image size, shown in the upload box. */
  dimensions?: string;
  kind: FieldKind;
  /** Must have a Hebrew value: the editor won't save without it, nor will the API. */
  required?: boolean;
  /** Force LTR on single-language text (email, phone). */
  ltr?: boolean;
  /** Numbers only: numeric keypad on phones. */
  numeric?: boolean;
  /** Toggle only. */
  icon?: ComponentType<{ className?: string }>;
  onLabel?: string;
  offLabel?: string;
};

export type ContentSection = {
  id: string;
  heading: string;
  description?: string;
  fields: ContentField[];
};

export type ContentGroupId = "entry" | "about" | "site" | "shipping" | "settings";

export type ContentGroup = {
  id: ContentGroupId;
  label: string;
  description: string;
  icon: ComponentType<{ className?: string }>;
  /** Public path of the page this group edits (for "view page"). */
  sitePath?: string;
  /** Related admin screen for things not edited here (products, projects). */
  related?: { href: string; label: string };
  sections: ContentSection[];
};

export const BILINGUAL_KINDS: FieldKind[] = ["bilingual_text", "bilingual_textarea", "richtext"];
export const isBilingual = (f: ContentField) => BILINGUAL_KINDS.includes(f.kind);

export const CONTENT_GROUPS: ContentGroup[] = [
  {
    id: "entry",
    label: "דף הבית",
    description: "הדף הראשון באתר: תמונה רחבה בראש העמוד, שורת פתיחה, ומתחתיהן החנות.",
    icon: SparklesIcon,
    sitePath: "/",
    related: { href: "/admin/products", label: "לניהול המוצרים" },
    sections: [
      {
        id: "entry-main",
        heading: "תמונה ושורת פתיחה",
        fields: [
          {
            key: "hero_image",
            label: "תמונה ראשית",
            kind: "image",
            where: "רוחב מלא בראש דף הבית. התפריט והלוגו (בלבן) יושבים עליה.",
            dimensions: "תמונה לרוחב, 2400 פיקסלים לפחות בצד הארוך.",
          },
          {
            key: "hero_ratio",
            label: "יחס התמונה",
            kind: "text",
            ltr: true,
            where: "הגובה של התמונה הראשית ביחס לרוחב.",
            help: "אחד מ־16:9 (ברירת מחדל), 3:2 (גבוהה יותר) או 21:9 (רחבה ונמוכה). מתאימים לתמונה.",
            ifEmpty: "16:9.",
            placeholder: "16:9",
          },
          {
            key: "hero_image_alt",
            label: "תיאור התמונה (לקוראי מסך)",
            label_en: "Photo description",
            kind: "bilingual_text",
            required: true,
            where: "לא מוצג באתר; מוקרא לגולשים עיוורים. חובה לפי חוק הנגישות.",
            help: "משפט קצר שמתאר מה רואים, למשל: כיסא עץ באור חם על רקע קיר.",
          },
          {
            key: "hero_title",
            label: "שורת פתיחה",
            label_en: "Opening line",
            kind: "bilingual_text",
            where: "מתחת לתמונה, בצד ימין, באות גדולה.",
            ifEmpty: "יוצג: יוצרים שלום בחלל הפנימי שלכם.",
            placeholder: "יוצרים שלום בחלל הפנימי שלכם.",
          },
        ],
      },
    ],
  },
  {
    id: "about",
    label: "אודות",
    description: "תמונה אחת, טקסט אחד וכפתור 'צרו קשר' (לאימייל מ'כלל האתר').",
    icon: UserIcon,
    sitePath: "/about",
    sections: [
      {
        id: "about-main",
        heading: "תמונה וטקסט",
        fields: [
          {
            key: "about_portrait",
            label: "תמונה שלך בסדנה",
            kind: "image",
            where: "במרכז הדף, ריבועית.",
            dimensions: "ריבוע (1:1), 2400×2400",
          },
          {
            key: "about_text",
            label: "טקסט",
            label_en: "Text",
            kind: "richtext",
            where: "מתחת לתמונה, ברוחב התמונה, מיושר לשני הצדדים.",
            help: "פסקה אחת או שתיים. בערך 7 שורות ברוחב התמונה.",
          },
        ],
      },
    ],
  },
  {
    id: "site",
    label: "כלל האתר",
    description: "דברים שמופיעים בכל העמודים: באנר עליון, פרטי קשר ופוטר.",
    icon: GlobeAltIcon,
    sections: [
      {
        id: "site-banner",
        heading: "באנר עליון",
        description: "פס הודעה דק מעל התפריט, בכל עמוד.",
        fields: [
          { key: "banner_enabled", label: "להציג את הבאנר", kind: "toggle", icon: MegaphoneIcon },
          {
            key: "banner_text",
            label: "טקסט",
            label_en: "Text",
            kind: "bilingual_text",
            placeholder: "משלוח חינם בהזמנות מעל ₪250",
            help: "שינוי הטקסט מציג את הבאנר מחדש גם למי שסגר אותו.",
          },
          {
            key: "banner_link",
            label: "קישור",
            kind: "url",
            placeholder: "/shop",
            ifEmpty: "הבאנר לא יהיה לחיץ.",
          },
        ],
      },
      {
        id: "site-contact",
        heading: "פרטי קשר",
        description: "מופיעים ב'צרו קשר' בדף אודות, בכפתור הוואטסאפ הצף ובכפתור 'שאלה על הפריט'.",
        fields: [
          {
            key: "whatsapp_number",
            label: "מספר וואטסאפ",
            kind: "text",
            ltr: true,
            placeholder: "972501234567",
            help: "עם קידומת מדינה, בלי 0 ובלי מקפים: 972501234567",
            ifEmpty: "כפתורי הוואטסאפ לא יוצגו.",
          },
          { key: "contact_email", label: "אימייל", kind: "text", ltr: true, placeholder: "studio@example.com" },
          { key: "contact_heading", label: "כותרת 'צרו קשר'", label_en: "Contact heading", kind: "bilingual_text" },
          { key: "contact_text", label: "טקסט הזמנה", label_en: "Invitation text", kind: "bilingual_textarea" },
          {
            key: "whatsapp_message",
            label: "הודעה מוכנה בוואטסאפ",
            label_en: "Pre-filled WhatsApp message",
            kind: "bilingual_textarea",
            where: "הטקסט שכבר כתוב כשלקוח פותח שיחה מהכפתור הצף.",
          },
        ],
      },
      {
        id: "site-footer",
        heading: "פוטר",
        fields: [
          {
            key: "social_links",
            label: "רשתות חברתיות",
            kind: "social-links",
            where: "הקישור לאינסטגרם (@orot.vekelim) בתחתית כל עמוד, בגלריה ובאודות.",
            ifEmpty: "הקישור יוביל ל־instagram.com/orot.vekelim.",
          },
        ],
      },
    ],
  },
  {
    id: "shipping",
    label: "משלוחים",
    description: "מחיר המשלוח, משלוח חינם, זמנים ואיסוף עצמי. משמש בעמוד התשלום, במייל לאישור ההזמנה ובמדיניות המשלוחים.",
    icon: TruckIcon,
    sitePath: "/legal/shipping",
    sections: [
      {
        id: "shipping-price",
        heading: "מחיר",
        fields: [
          {
            key: "shipping_post_price",
            label: "מחיר משלוח בדואר (₪)",
            kind: "text",
            ltr: true,
            numeric: true,
            placeholder: "30",
            where: "נוסף לכל הזמנה בדואר בעמוד התשלום, ומופיע במדיניות המשלוחים.",
            help: "מספר בלבד, בלי ₪.",
            ifEmpty: "ייגבו ₪30.",
          },
          {
            key: "shipping_free_over",
            label: "משלוח חינם בהזמנות מעל (₪)",
            kind: "text",
            ltr: true,
            numeric: true,
            placeholder: "250",
            where: "הזמנה בסכום הזה ומעלה מקבלת משלוח בדואר חינם, אוטומטית בעמוד התשלום.",
            help: "מספר בלבד. אם הבאנר העליון מבטיח משלוח חינם — הסכום כאן חייב להתאים לו.",
            ifEmpty: "אין משלוח חינם; כל הזמנה בדואר משלמת את מחיר המשלוח.",
          },
        ],
      },
      {
        id: "shipping-times",
        heading: "זמנים",
        fields: [
          {
            key: "shipping_processing_days",
            label: "ימי הכנה בסטודיו",
            kind: "text",
            ltr: true,
            placeholder: "1-3",
            where: "מאישור התשלום ועד המסירה לדואר. מופיע במדיניות המשלוחים.",
          },
          {
            key: "shipping_post_eta",
            label: "זמן משלוח בדואר",
            label_en: "Postal delivery time",
            kind: "bilingual_text",
            placeholder: "עד 7 ימי עסקים",
            where: "בעמוד התשלום, במייל לאישור ההזמנה ובמדיניות המשלוחים.",
          },
        ],
      },
      {
        id: "shipping-pickup",
        heading: "איסוף עצמי",
        fields: [
          {
            key: "shipping_pickup_address",
            label: "כתובת לאיסוף",
            label_en: "Pickup address",
            kind: "bilingual_text",
            where: "בעמוד התשלום, בעמוד 'ההזמנה התקבלה' ובמייל — רק ללקוחות שבחרו איסוף.",
            ifEmpty: "ייכתב ללקוח שהכתובת תישלח בוואטסאפ.",
          },
          {
            key: "shipping_pickup_hours",
            label: "שעות איסוף",
            label_en: "Pickup hours",
            kind: "bilingual_text",
            placeholder: "א׳–ה׳, 10:00–17:00, בתיאום מראש",
            ifEmpty: "ייכתב ללקוח שניצור קשר לתיאום שעה.",
          },
        ],
      },
    ],
  },
  {
    id: "settings",
    label: "הגדרות",
    description: "הגדרות טכניות. בדרך כלל אין צורך לשנות.",
    icon: Cog6ToothIcon,
    sections: [
      {
        id: "settings-email",
        heading: "שליחת אימיילים",
        description: "דרך מה נשלחים אישורי ההזמנה ללקוחות. פרטי החיבור עצמם שמורים בשרת.",
        fields: [
          {
            key: "email_use_gmail",
            label: "שליחה דרך Gmail",
            kind: "toggle",
            icon: EnvelopeIcon,
            onLabel: "Gmail — נשלח מחשבון Gmail אישי",
            offLabel: "Resend — נשלח מהדומיין של הסטודיו (מומלץ)",
          },
        ],
      },
    ],
  },
];

export const groupFields = (g: ContentGroup) => g.sections.flatMap((s) => s.fields);

/** Keys that must have a Hebrew value (see ContentField.required). */
export const REQUIRED_KEYS: string[] = CONTENT_GROUPS.flatMap(groupFields)
  .filter((f) => f.required)
  .map((f) => f.key);

export function getContentGroup(id: string): ContentGroup | undefined {
  return CONTENT_GROUPS.find((g) => g.id === id);
}

type Values = Record<string, { he: string; en: string }>;

const isEmptyValue = (v: string | undefined) => !v || !v.trim() || v.trim() === "[]";

/** Filled / total (toggles don't count) and missing English translations. */
export function groupStatus(g: ContentGroup, values: Values) {
  const fields = groupFields(g).filter((f) => f.kind !== "toggle");
  const filled = fields.filter((f) => !isEmptyValue(values[f.key]?.he)).length;
  const missingEn = fields.filter(
    (f) => isBilingual(f) && !isEmptyValue(values[f.key]?.he) && isEmptyValue(values[f.key]?.en)
  ).length;
  return { filled, total: fields.length, missingEn };
}

export function fieldIsEmpty(values: Values, key: string, lang: "he" | "en" = "he") {
  return isEmptyValue(values[key]?.[lang]);
}
