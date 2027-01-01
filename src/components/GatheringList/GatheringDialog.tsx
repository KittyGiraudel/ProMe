'use client'

import { Alert, Empty, Modal, Tabs } from 'antd'
import { useTranslations } from 'next-intl'
import { BiomeBubble } from '@/components/BiomeBubble/BiomeBubble'
import { RichText } from '@/components/RichText/RichText'
import { BIOME_IDS } from '@/constants/misc'
import type { GatherableBiomeId } from '@/lib/gathering/schema'
import { GATHERING_SCHEMA } from '@/lib/gathering/schema'
import type { PossibleBiomeId, TranslationKey } from '@/lib/types'
import { GatheringList } from './GatheringList'

import './GatheringDialog.css'

type Props = {
  open: boolean
  onClose: () => void
  currentBiome: PossibleBiomeId
}

export default function GatheringDialog({
  open,
  onClose,
  currentBiome,
}: Props) {
  const t = useTranslations()
  const defaultActiveKey =
    currentBiome === 'unexplored' ? BIOME_IDS[0] : currentBiome

  return (
    <Modal
      open={open}
      onCancel={onClose}
      title={t('characters.map.gathering_dialog_title')}
      footer={null}
      destroyOnHidden>
      <Tabs
        defaultActiveKey={defaultActiveKey}
        items={BIOME_IDS.map(biome => {
          const baseKey = `common.gathering.${biome as GatherableBiomeId}`
          const hintKey = `${baseKey}.hint` as TranslationKey
          const warnKey = `${baseKey}.warning` as TranslationKey
          const key = t.has(hintKey)
            ? hintKey
            : t.has(warnKey)
              ? warnKey
              : undefined
          return {
            key: biome,
            label: (
              <>
                <BiomeBubble biome={biome} /> {t(`biomes.${biome}.name`)}
              </>
            ),
            children: GATHERING_SCHEMA[biome] ? (
              <>
                <GatheringList biome={biome as GatherableBiomeId} />
                {key && (
                  <Alert
                    className='GatheringDialog__hint'
                    type={key.includes('warning') ? 'warning' : 'info'}
                    title={<RichText text={t(key)} lineBreaks={false} />}
                  />
                )}
              </>
            ) : (
              <Empty description={t('characters.map.gathering_empty')} />
            ),
          }
        })}
      />
    </Modal>
  )
}
