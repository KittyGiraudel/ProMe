'use client'

import DeleteOutlined from '@ant-design/icons/lib/icons/DeleteOutlined'
import HolderOutlined from '@ant-design/icons/lib/icons/HolderOutlined'
import { RestrictToVerticalAxis } from '@dnd-kit/abstract/modifiers'
import {
  PointerActivationConstraints,
  PointerSensor,
  type Sensors,
} from '@dnd-kit/dom'
import { DragDropProvider } from '@dnd-kit/react'
import { isSortable, useSortable } from '@dnd-kit/react/sortable'
import {
  Button,
  Card,
  ConfigProvider,
  Empty,
  Form,
  FormListFieldData,
  Input,
  InputNumber,
  Typography,
} from 'antd'
import { useTranslations } from 'next-intl'
import { HelpButton } from '@/components/HelpButton/HelpButton'
import { useWatchedInventory } from '@/hooks/useCharacterSheetDerived'
import { randomId } from '@/lib/character/model'

import './InventoryCard.css'

const INVENTORY_SORT_MODIFIERS = [RestrictToVerticalAxis]

function inventoryDragSensors(defaults: Sensors): Sensors {
  return [
    ...defaults.filter(sensor => sensor !== PointerSensor),
    PointerSensor.configure({
      activationConstraints(event) {
        if (event.pointerType === 'touch') {
          return [
            new PointerActivationConstraints.Delay({
              value: 180,
              tolerance: 8,
            }),
          ]
        }

        return [new PointerActivationConstraints.Distance({ value: 6 })]
      },
    }),
  ]
}

function SortableInventoryRow({
  field,
  index,
  disabled,
  onRemove,
}: {
  field: FormListFieldData
  index: number
  disabled: boolean
  onRemove: (name: number) => void
}) {
  const t = useTranslations()
  const { ref, handleRef, isDragging } = useSortable({
    id: field.key,
    index,
    disabled,
    modifiers: INVENTORY_SORT_MODIFIERS,
  })

  return (
    <div
      ref={ref}
      className={
        isDragging
          ? 'InventoryCard__Sortable InventoryCard__Sortable--dragging'
          : 'InventoryCard__Sortable'
      }>
      <div className='InventoryCard__Row'>
        {disabled ? null : (
          <Button
            ref={handleRef}
            type='text'
            className='InventoryCard__DragHandle'
            icon={<HolderOutlined />}
            aria-label={t('characters.inventory.reorder_item')}
          />
        )}

        <div className='InventoryCard__Quantity'>
          <Form.Item
            name={[field.name, 'quantity']}
            label={t('characters.inventory.item_quantity_label')}
            noStyle>
            <InputNumber min={1} />
          </Form.Item>
        </div>

        <div className='InventoryCard__Name'>
          <Form.Item
            name={[field.name, 'label']}
            label={t('characters.inventory.item_name_label')}
            noStyle>
            <Input placeholder={t('characters.inventory.item_name_label')} />
          </Form.Item>
        </div>

        <div className='InventoryCard__Note'>
          <Form.Item
            name={[field.name, 'note']}
            label={t('characters.inventory.item_note_label')}
            noStyle>
            <Input placeholder={t('characters.inventory.item_note_label')} />
          </Form.Item>
        </div>

        <Button
          className='InventoryCard__DeleteButton'
          danger
          onClick={() => onRemove(field.name)}
          aria-label={t('common.actions.delete')}
          icon={<DeleteOutlined />}>
          <span className='InventoryCard__DeleteButton-label'>
            {t('common.actions.delete')}
          </span>
        </Button>
      </div>
    </div>
  )
}

export function InventoryCard() {
  const t = useTranslations()
  const { componentDisabled } = ConfigProvider.useConfig()
  const { limit: inventoryLimit } = useWatchedInventory()
  const sortableDisabled = Boolean(componentDisabled)

  return (
    <Form.List name='inventory'>
      {(fields, { add, remove, move }) => (
        <Card
          title={
            <h2>
              {t.rich('characters.inventory.inventory_section', {
                status: content => (
                  <Typography.Text type='secondary'>{content}</Typography.Text>
                ),
                limit: inventoryLimit,
                count: fields.length,
              })}
            </h2>
          }
          extra={
            <HelpButton
              label={t('rulebook.information')}
              tooltip={t('rulebook.inventory_footnote')}
            />
          }
          actions={
            !componentDisabled
              ? [
                  <Button
                    key='add'
                    onClick={() =>
                      add({
                        id: randomId(),
                        label: '',
                        quantity: 1,
                        note: '',
                      })
                    }
                    disabled={
                      inventoryLimit <= 0 ||
                      (inventoryLimit > 0 && fields.length >= inventoryLimit)
                    }>
                    {t('characters.inventory.add_item')}
                  </Button>,
                ]
              : undefined
          }
          id='inventory'>
          {fields.length > 0 ? (
            <DragDropProvider
              sensors={inventoryDragSensors}
              onDragEnd={event => {
                if (event.canceled) return
                const { source } = event.operation
                if (!isSortable(source)) return
                if (source.initialIndex === source.index) return
                move(source.initialIndex, source.index)
              }}>
              <div className='InventoryCard__List'>
                {fields.map((field, index) => (
                  <SortableInventoryRow
                    key={field.key}
                    field={field}
                    index={index}
                    disabled={sortableDisabled}
                    onRemove={remove}
                  />
                ))}
              </div>
            </DragDropProvider>
          ) : (
            <Empty description={t('characters.inventory.inventory_empty')} />
          )}
        </Card>
      )}
    </Form.List>
  )
}
