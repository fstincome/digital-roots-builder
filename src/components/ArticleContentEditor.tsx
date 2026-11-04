import { useEffect } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import { Bold, Italic, Heading2, List, ListOrdered, Link as LinkIcon, Undo2, Redo2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ArticleContentEditor({ value, onChange }: { value: string; onChange: (html: string) => void }) {
  const editor = useEditor({
    extensions: [StarterKit, Link.configure({ openOnClick: false, protocols: ["https", "http", "mailto"] })],
    content: value,
    editorProps: { attributes: { class: "min-h-72 p-4 prose dark:prose-invert max-w-none focus:outline-none text-foreground", role: "textbox", "aria-label": "Contenu de l’article", "aria-multiline": "true" } },
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  });
  useEffect(() => { if (editor && editor.getHTML() !== value) editor.commands.setContent(value, false); }, [editor, value]);
  if (!editor) return null;
  const tools = [
    { label: "Gras", icon: Bold, active: editor.isActive("bold"), action: () => editor.chain().focus().toggleBold().run() },
    { label: "Italique", icon: Italic, active: editor.isActive("italic"), action: () => editor.chain().focus().toggleItalic().run() },
    { label: "Sous-titre", icon: Heading2, active: editor.isActive("heading", { level: 2 }), action: () => editor.chain().focus().toggleHeading({ level: 2 }).run() },
    { label: "Liste", icon: List, active: editor.isActive("bulletList"), action: () => editor.chain().focus().toggleBulletList().run() },
    { label: "Liste numérotée", icon: ListOrdered, active: editor.isActive("orderedList"), action: () => editor.chain().focus().toggleOrderedList().run() },
    { label: "Lien", icon: LinkIcon, active: editor.isActive("link"), action: () => { const url = window.prompt("Adresse du lien", editor.getAttributes("link").href || "https://"); if (url === null) return; if (!url) editor.chain().focus().unsetLink().run(); else if (/^(https?:\/\/|mailto:)/i.test(url)) editor.chain().focus().setLink({ href: url }).run(); } },
    { label: "Annuler", icon: Undo2, active: false, action: () => editor.chain().focus().undo().run() },
    { label: "Rétablir", icon: Redo2, active: false, action: () => editor.chain().focus().redo().run() },
  ];
  return <div className="rounded-md border border-input bg-background">
    <div className="flex flex-wrap gap-1 border-b border-border p-2" role="toolbar" aria-label="Mise en forme">
      {tools.map(tool => <Button key={tool.label} type="button" variant={tool.active ? "secondary" : "ghost"} size="icon" title={tool.label} aria-label={tool.label} aria-pressed={tool.active} onClick={tool.action}><tool.icon size={16} /></Button>)}
    </div>
    <EditorContent editor={editor} />
  </div>;
}