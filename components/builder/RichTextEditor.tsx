"use client"

import { useEffect, useState } from "react"
import {
  ClassicEditor,
  Alignment,
  AutoImage,
  AutoLink,
  Autoformat,
  BlockQuote,
  Bold,
  Code,
  CodeBlock,
  Essentials,
  FindAndReplace,
  FontBackgroundColor,
  FontColor,
  FontFamily,
  FontSize,
  GeneralHtmlSupport,
  Heading,
  Highlight,
  HorizontalLine,
  Image,
  ImageCaption,
  ImageInsert,
  ImageResize,
  ImageStyle,
  ImageToolbar,
  ImageUpload,
  Indent,
  IndentBlock,
  Italic,
  Link,
  LinkImage,
  List,
  Paragraph,
  PasteFromOffice,
  RemoveFormat,
  SourceEditing,
  Strikethrough,
  Subscript,
  Superscript,
  Table,
  TableCaption,
  TableCellProperties,
  TableColumnResize,
  TableProperties,
  TableToolbar,
  Underline,
  Undo,
  type EditorConfig,
  type FileLoader,
  type UploadAdapter,
  type UploadResponse,
} from "ckeditor5"
import { CKEditor } from "@ckeditor/ckeditor5-react"

import "ckeditor5/ckeditor5.css"

class MediaUploadAdapter implements UploadAdapter {
  private loader: FileLoader
  private xhr: XMLHttpRequest | null = null

  constructor(loader: FileLoader) {
    this.loader = loader
  }

  async upload(): Promise<UploadResponse> {
    const file = await this.loader.file
    if (!file) throw new Error("Keine Datei")

    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest()
      this.xhr = xhr
      xhr.open("POST", "/api/media", true)
      xhr.responseType = "json"
      xhr.upload.addEventListener("progress", (e) => {
        if (e.lengthComputable) {
          this.loader.uploadTotal = e.total
          this.loader.uploaded = e.loaded
        }
      })
      xhr.addEventListener("error", () => reject("Upload fehlgeschlagen"))
      xhr.addEventListener("abort", () => reject())
      xhr.addEventListener("load", () => {
        const res = xhr.response as { url?: string; error?: string } | null
        if (!res || xhr.status >= 400 || !res.url) {
          reject(res?.error ?? "Upload fehlgeschlagen")
          return
        }
        resolve({ default: res.url })
      })
      const fd = new FormData()
      fd.append("file", file)
      xhr.send(fd)
    })
  }

  abort() {
    this.xhr?.abort()
  }
}

const editorConfig: EditorConfig = {
  licenseKey: "GPL",
  plugins: [
    Alignment,
    AutoImage,
    AutoLink,
    Autoformat,
    BlockQuote,
    Bold,
    Code,
    CodeBlock,
    Essentials,
    FindAndReplace,
    FontBackgroundColor,
    FontColor,
    FontFamily,
    FontSize,
    GeneralHtmlSupport,
    Heading,
    Highlight,
    HorizontalLine,
    Image,
    ImageCaption,
    ImageInsert,
    ImageResize,
    ImageStyle,
    ImageToolbar,
    ImageUpload,
    Indent,
    IndentBlock,
    Italic,
    Link,
    LinkImage,
    List,
    Paragraph,
    PasteFromOffice,
    RemoveFormat,
    SourceEditing,
    Strikethrough,
    Subscript,
    Superscript,
    Table,
    TableCaption,
    TableCellProperties,
    TableColumnResize,
    TableProperties,
    TableToolbar,
    Underline,
    Undo,
  ],
  toolbar: {
    items: [
      "undo", "redo",
      "|",
      "sourceEditing", "findAndReplace",
      "|",
      "heading", "style",
      "|",
      "bold", "italic", "underline", "strikethrough", "code",
      "|",
      "subscript", "superscript",
      "|",
      "fontFamily", "fontSize", "fontColor", "fontBackgroundColor", "highlight",
      "|",
      "alignment",
      "|",
      "bulletedList", "numberedList", "outdent", "indent",
      "|",
      "link", "insertImage", "insertTable", "blockQuote", "codeBlock", "horizontalLine",
      "|",
      "removeFormat",
    ],
    shouldNotGroupWhenFull: true,
  },
  heading: {
    options: [
      { model: "paragraph", title: "Absatz", class: "ck-heading_paragraph" },
      { model: "heading1", view: "h1", title: "Überschrift 1", class: "ck-heading_heading1" },
      { model: "heading2", view: "h2", title: "Überschrift 2", class: "ck-heading_heading2" },
      { model: "heading3", view: "h3", title: "Überschrift 3", class: "ck-heading_heading3" },
      { model: "heading4", view: "h4", title: "Überschrift 4", class: "ck-heading_heading4" },
      { model: "heading5", view: "h5", title: "Überschrift 5", class: "ck-heading_heading5" },
      { model: "heading6", view: "h6", title: "Überschrift 6", class: "ck-heading_heading6" },
    ],
  },
  image: {
    toolbar: [
      "imageTextAlternative",
      "|",
      "imageStyle:inline",
      "imageStyle:block",
      "imageStyle:side",
      "|",
      "toggleImageCaption",
      "resizeImage",
      "|",
      "linkImage",
    ],
  },
  table: {
    contentToolbar: [
      "tableColumn",
      "tableRow",
      "mergeTableCells",
      "tableProperties",
      "tableCellProperties",
      "toggleTableCaption",
    ],
  },
  link: {
    defaultProtocol: "https://",
    addTargetToExternalLinks: true,
  },
  htmlSupport: {
    allow: [{ name: /.*/, attributes: true, classes: true, styles: true }],
  },
  language: "de",
}

export function RichTextEditor({
  value,
  onChange,
}: {
  value: string
  onChange: (html: string) => void
}) {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  if (!mounted) {
    return (
      <div className="rounded border border-input bg-background px-3 py-2 text-sm text-muted-foreground">
        Editor wird geladen…
      </div>
    )
  }

  return (
    <div className="rich-text-editor">
      <CKEditor
        editor={ClassicEditor}
        data={value}
        config={editorConfig}
        onReady={(editor) => {
          editor.plugins.get("FileRepository").createUploadAdapter = (loader) =>
            new MediaUploadAdapter(loader)
        }}
        onChange={(_evt, editor) => onChange(editor.getData())}
      />
    </div>
  )
}
