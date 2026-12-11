import { useFormContext, useWatch } from 'react-hook-form'
import { SelectInput } from '@/components/form/SelectInput'
import { TextInput } from '@/components/form/TextInput'
import { SectionCard } from '@/components/ui/SectionCard'
import { formatDocumentNumber } from '@/utils/numbering'
import { toOptions } from '@/utils/options'
import { DOCUMENT_TYPE_LABELS, SEQUENCE_RESET_LABELS } from '../companyOptions'
import type { RulesFormInput, RulesFormValues } from './businessRulesSchema'

/** One row per document type: pattern, next counter, reset rule and a live preview of the next number. */
export function NumberingSection() {
  const { register, control, formState } = useFormContext<RulesFormInput, unknown, RulesFormValues>()
  const rows = useWatch({ control, name: 'numbering' }) ?? []
  const errors = formState.errors.numbering

  return (
    <SectionCard
      flush
      title="Document Numbering"
      description="Tokens: {YYYY} year, {YY} short year, {MM} month, {0000} counter (as many zeros as digits)."
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-body-sm">
          <caption className="sr-only">Document numbering series</caption>
          <thead className="bg-surface-low text-label-md text-on-surface-variant">
            <tr>
              <th scope="col" className="px-4 py-2">
                Document
              </th>
              <th scope="col" className="px-4 py-2">
                Pattern
              </th>
              <th scope="col" className="px-4 py-2">
                Next number
              </th>
              <th scope="col" className="px-4 py-2">
                Counter resets
              </th>
              <th scope="col" className="px-4 py-2">
                Next document
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => {
              const rowErrors = errors?.[index]
              const sequence = Number(row.nextSequence)
              const preview = row.pattern && sequence > 0 && !rowErrors?.pattern ? formatDocumentNumber(row.pattern, sequence) : '—'
              const type = row.documentType ?? 'purchase_order'
              return (
                <tr key={type} className="border-t border-outline-variant align-top">
                  <th scope="row" className="px-4 py-3 text-label-lg font-medium">
                    {DOCUMENT_TYPE_LABELS[type]}
                  </th>
                  <td className="px-4 py-3">
                    <TextInput
                      aria-label={`${DOCUMENT_TYPE_LABELS[type]} pattern`}
                      mono
                      hasError={!!rowErrors?.pattern}
                      aria-describedby={rowErrors?.pattern ? `num-${index}-pattern-error` : undefined}
                      {...register(`numbering.${index}.pattern`)}
                    />
                    {rowErrors?.pattern && (
                      <p id={`num-${index}-pattern-error`} className="mt-1 text-body-sm text-error">
                        {rowErrors.pattern.message}
                      </p>
                    )}
                  </td>
                  <td className="w-36 px-4 py-3">
                    <TextInput
                      aria-label={`${DOCUMENT_TYPE_LABELS[type]} next number`}
                      type="number"
                      min={1}
                      hasError={!!rowErrors?.nextSequence}
                      aria-describedby={rowErrors?.nextSequence ? `num-${index}-seq-error` : undefined}
                      {...register(`numbering.${index}.nextSequence`)}
                    />
                    {rowErrors?.nextSequence && (
                      <p id={`num-${index}-seq-error`} className="mt-1 text-body-sm text-error">
                        {rowErrors.nextSequence.message}
                      </p>
                    )}
                  </td>
                  <td className="w-48 px-4 py-3">
                    <SelectInput
                      aria-label={`${DOCUMENT_TYPE_LABELS[type]} counter reset`}
                      options={toOptions(SEQUENCE_RESET_LABELS)}
                      {...register(`numbering.${index}.resetEvery`)}
                    />
                  </td>
                  <td className="px-4 py-3 pt-5 font-mono text-label-lg text-primary whitespace-nowrap" aria-live="polite">
                    {preview}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </SectionCard>
  )
}
