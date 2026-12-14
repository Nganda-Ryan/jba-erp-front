"use client";

import Link from "@tiptap/extension-link";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  Bold,
  Italic,
  Link2,
  List,
  ListOrdered,
  Strikethrough,
  Unlink,
} from "lucide-react";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { t } from "@/i18n/t";

type RichTextEditorProps = {
  value: string;
  onChange: (html: string) => void;
  disabled?: boolean;
  id?: string;
  "aria-label"?: string;
  className?: string;
};

export function RichTextEditor({
  value,
  onChange,
  disabled = false,
  id,
  "aria-label": ariaLabel,
  className,
}: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
      }),
      Link.configure({
        openOnClick: false,
        autolink: true,
        linkOnPaste: true,
      }),
    ],
    content: value || "",
    editable: !disabled,
    immediatelyRender: false,
    onUpdate: ({ editor: ed }) => {
      onChange(ed.getHTML());
    },
    editorProps: {
      attributes: {
        class:
          "min-h-[140px] max-h-[280px] overflow-y-auto px-3 py-2 text-sm focus:outline-none [&_a]:text-primary [&_a]:underline",
      },
    },
  });

  useEffect(() => {
    if (!editor) return;
    editor.setEditable(!disabled);
  }, [disabled, editor]);

  useEffect(() => {
    if (!editor) return;
    const current = editor.getHTML();
    const normalized = value || "<p></p>";
    if (current !== normalized && (value || current !== "<p></p>")) {
      editor.commands.setContent(normalized, { emitUpdate: false });
    }
  }, [editor, value]);

  if (!editor) {
    return (
      <div
        className={cn(
          "h-[180px] animate-pulse rounded-md border border-input bg-muted/40",
          className,
        )}
        role="status"
        aria-label={t("richText.loading")}
      />
    );
  }

  const activeEditor = editor;

  function toggleLink() {
    if (activeEditor.isActive("link")) {
      activeEditor.chain().focus().unsetLink().run();
      return;
    }
    const previous = activeEditor.getAttributes("link").href as string | undefined;
    const url = window.prompt(t("richText.linkPrompt"), previous ?? "https://");
    if (url == null) return;
    const trimmed = url.trim();
    if (!trimmed) {
      activeEditor.chain().focus().unsetLink().run();
      return;
    }
    activeEditor.chain().focus().extendMarkRange("link").setLink({ href: trimmed }).run();
  }

  return (
    <div
      className={cn(
        "overflow-hidden rounded-md border border-input bg-background focus-within:ring-2 focus-within:ring-ring",
        disabled && "opacity-70",
        className,
      )}
    >
      <div className="flex flex-wrap gap-0.5 border-b border-border bg-muted/40 p-1">
        <ToolbarButton
          pressed={editor.isActive("bold")}
          label={t("richText.bold")}
          disabled={disabled}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <Bold size={16} aria-hidden />
        </ToolbarButton>
        <ToolbarButton
          pressed={editor.isActive("italic")}
          label={t("richText.italic")}
          disabled={disabled}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <Italic size={16} aria-hidden />
        </ToolbarButton>
        <ToolbarButton
          pressed={editor.isActive("strike")}
          label={t("richText.strike")}
          disabled={disabled}
          onClick={() => editor.chain().focus().toggleStrike().run()}
        >
          <Strikethrough size={16} aria-hidden />
        </ToolbarButton>
        <ToolbarButton
          pressed={editor.isActive("bulletList")}
          label={t("richText.bulletList")}
          disabled={disabled}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          <List size={16} aria-hidden />
        </ToolbarButton>
        <ToolbarButton
          pressed={editor.isActive("orderedList")}
          label={t("richText.orderedList")}
          disabled={disabled}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          <ListOrdered size={16} aria-hidden />
        </ToolbarButton>
        <ToolbarButton
          pressed={editor.isActive("link")}
          label={editor.isActive("link") ? t("richText.unlink") : t("richText.link")}
          disabled={disabled}
          onClick={toggleLink}
        >
          {editor.isActive("link") ? (
            <Unlink size={16} aria-hidden />
          ) : (
            <Link2 size={16} aria-hidden />
          )}
        </ToolbarButton>
      </div>
      <EditorContent id={id} editor={editor} aria-label={ariaLabel} />
    </div>
  );
}

function ToolbarButton({
  children,
  label,
  pressed,
  disabled,
  onClick,
}: {
  children: React.ReactNode;
  label: string;
  pressed?: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <Button
      type="button"
      variant={pressed ? "secondary" : "ghost"}
      size="icon"
      className="size-8"
      aria-label={label}
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </Button>
  );
}