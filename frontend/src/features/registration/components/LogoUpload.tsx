import { useRef, useState, type ChangeEvent } from 'react'
import { ImageUp, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'

/**
 * Company logo picker with preview.
 * The image is read into a data URL so it can be previewed and kept in the
 * registration draft. Only PNG, JPG or SVG up to 2 MB are accepted.
 */
const MAX_SIZE_BYTES = 2 * 1024 * 1024
const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/svg+xml']

interface LogoUploadProps {
  dataUrl: string
  fileName: string
  onChange: (dataUrl: string, fileName: string) => void
}

export function LogoUpload({ dataUrl, fileName, onChange }: LogoUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string | null>(null)

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = '' // allow choosing the same file again later
    if (!file) return

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError('Please choose a PNG, JPG or SVG image.')
      return
    }
    if (file.size > MAX_SIZE_BYTES) {
      setError('The logo must be 2 MB or smaller.')
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      setError(null)
      onChange(String(reader.result), file.name)
    }
    reader.onerror = () => setError('Could not read this file. Please try another one.')
    reader.readAsDataURL(file)
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-label-md text-on-surface">Company logo</span>
      <div className="flex items-center gap-4 rounded-md border border-dashed border-outline-variant bg-surface-low p-4">
        <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-md border border-outline-variant bg-surface">
          {dataUrl ? (
            <img src={dataUrl} alt="Company logo preview" className="size-full object-contain" />
          ) : (
            <ImageUp className="size-6 text-on-surface-variant" aria-hidden="true" />
          )}
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          <span className="truncate text-body-sm text-on-surface-variant">
            {fileName || 'PNG, SVG or JPG, up to 2 MB'}
          </span>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" onClick={() => inputRef.current?.click()}>
              {dataUrl ? 'Change logo' : 'Upload logo'}
            </Button>
            {dataUrl && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => onChange('', '')}
                leftIcon={<Trash2 className="size-3.5" aria-hidden="true" />}
              >
                Remove
              </Button>
            )}
          </div>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_TYPES.join(',')}
          className="hidden"
          aria-label="Upload company logo"
          onChange={handleFileChange}
        />
      </div>
      {error && <p className="text-body-sm text-error">{error}</p>}
    </div>
  )
}
