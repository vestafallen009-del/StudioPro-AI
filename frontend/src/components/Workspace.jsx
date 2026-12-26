import ImageCanvas from './ImageCanvas.jsx'
import ThumbnailStrip from './ThumbnailStrip.jsx'
import ProcessingStatus from './ProcessingStatus.jsx'

export default function Workspace(props) {
  return (
    <div className="workspace" onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => { e.preventDefault(); if (!e.target.closest('.drop') && e.dataTransfer.files.length) props.add(e.dataTransfer.files) }}>
      <ImageCanvas {...props} />
      <ThumbnailStrip {...props} />
      <ProcessingStatus {...props} />
    </div>
  )
}
