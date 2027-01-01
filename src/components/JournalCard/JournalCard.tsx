'use client'

import {
  Button,
  Card,
  ConfigProvider,
  Empty,
  Form,
  FormListFieldData,
  Input,
  Pagination,
} from 'antd'
import { useTranslations } from 'next-intl'
import { useCallback } from 'react'
import { Journal } from '@/components/Journal/Journal'
import { JournalEntryEditModal } from '@/components/Journal/JournalEntryEditModal'
import { JournalEntryFloatingEditor } from '@/components/Journal/JournalEntryFloatingEditor'
import { useSettings } from '@/components/PageSettings/SettingsContext'
import { SettingsHint } from '@/components/SettingsHint/SettingsHint'
import { useWatchedJournal } from '@/hooks/useCharacterSheetDerived'
import { PAGE_SIZE, useJournalActions } from '@/hooks/useJournalActions'
import { useJournalEditing } from '@/hooks/useJournalEditing'
import { useJournalHashNavigation } from '@/hooks/useJournalHashNavigation'
import { useJournalPagination } from '@/hooks/useJournalPagination'
import { useJournalSearch } from '@/hooks/useJournalSearch'
import { randomId } from '@/lib/character/model'

export function JournalCard({ isDead }: { isDead: boolean }) {
  return (
    <Form.List name='journalEntries'>
      {(fields, { add, remove }) => (
        <JournalCardInner
          fields={fields}
          onAddEntry={() =>
            add({
              id: randomId(),
              content: '',
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            })
          }
          onRemoveEntry={(index: number | number[]) => remove(index)}
          isDead={isDead}
        />
      )}
    </Form.List>
  )
}

export function JournalCardInner({
  fields,
  onAddEntry,
  onRemoveEntry,
  isDead,
}: {
  fields: FormListFieldData[]
  onAddEntry: () => void
  onRemoveEntry: (index: number | number[]) => void
  isDead: boolean
}) {
  const { componentDisabled } = ConfigProvider.useConfig()
  const { settings } = useSettings()
  const t = useTranslations()
  const totalCount = fields.length

  const { editEntry, isEditorOpen, closeEditor, floating, modal } =
    useJournalEditing(fields)
  const {
    searchTerm,
    setSearchTerm,
    fields: filteredFields,
  } = useJournalSearch(fields)
  const { currentPage, setCurrentPage, pagedFields, onPageChange } =
    useJournalPagination({ fields: filteredFields, searchTerm })
  const { entries } = useWatchedJournal()
  useJournalHashNavigation({
    entries,
    filteredFields,
    searchTerm,
    setSearchTerm,
    currentPage,
    setCurrentPage,
  })
  const { addEntry, removeEntry } = useJournalActions({
    count: totalCount,
    setCurrentPage,
    onAddEntry,
    onRemoveEntry,
  })

  const buttonInHeader = settings.journal.timelineReverseChronological
  const buttonInFooter = !buttonInHeader
  const canAddEntry = !componentDisabled

  const handleDelete = useCallback(() => {
    closeEditor()
    if (modal) removeEntry(modal.fieldName)
  }, [closeEditor, modal, removeEntry])

  const addEntryButton = (
    <Button onClick={addEntry}>
      {t('characters.journal.add_journal_entry')}
    </Button>
  )

  return (
    <>
      <Card
        title={<h2>{t('characters.journal.title')}</h2>}
        extra={canAddEntry && buttonInHeader ? addEntryButton : undefined}
        actions={canAddEntry && buttonInFooter ? [addEntryButton] : undefined}
        id='journal'>
        {totalCount === 0 ? (
          <Empty description={t('characters.journal.empty')} />
        ) : (
          <>
            <Input.Search
              allowClear
              aria-label={t('characters.journal.search_placeholder')}
              placeholder={t('characters.journal.search_placeholder')}
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              onSearch={setSearchTerm}
              style={{ marginBottom: 24 }}
            />

            {filteredFields.length === 0 ? (
              <Empty description={t('characters.journal.search_empty')} />
            ) : (
              <>
                <Journal
                  fields={pagedFields}
                  editEntry={editEntry}
                  isEditorOpen={isEditorOpen}
                />

                {filteredFields.length > PAGE_SIZE && (
                  <div className='Journal__pagination'>
                    <Pagination
                      current={currentPage}
                      total={filteredFields.length}
                      pageSize={PAGE_SIZE}
                      onChange={onPageChange}
                      showSizeChanger={false}
                    />
                  </div>
                )}
              </>
            )}
          </>
        )}
      </Card>

      {floating && <JournalEntryFloatingEditor {...floating} />}

      {modal && <JournalEntryEditModal {...modal} onDelete={handleDelete} />}

      {!isDead && <SettingsHint hintId='journal' />}
    </>
  )
}
