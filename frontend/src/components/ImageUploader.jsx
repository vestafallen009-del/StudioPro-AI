import { Upload } from 'lucide-react'

export default function ImageUploader({ label, accept, multiple, onFiles }) {
  return (
    <label className="drop" onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => { e.preventDefault(); const f = [...e.dataTransfer.files]; if (f.length) onFiles(multiple ? f : f.slice(0, 1)) }}>
      <Upload size={16} /><span>{label}</span>
      <input type="file" accept={accept} multiple={multiple} onChange={(e) => { if (e.target.files.length) onFiles([...e.target.files]); e.target.value = '' }} />
    </label>
  )
}
