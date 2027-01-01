'use client'

import { Alert, Button, Empty, Modal, Tabs } from 'antd'
import { useTranslations } from 'next-intl'
import { BiomeBubble } from '@/components/BiomeBubble/BiomeBubble'
import { DiceRollResult } from '@/components/DiceRollResult/DiceRollResult'
import { RichText } from '@/components/RichText/RichText'
import { Spacing } from '@/components/Spacing/Spacing'
import { BIOME_IDS } from '@/constants/misc'
import { useNotify } from '@/hooks/useNotify'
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
  const notification = useNotify()
  const defaultActiveKey =
    currentBiome === 'unexplored' ? BIOME_IDS[0] : currentBiome

  function handleRollDie() {
    notification.open({
      title: t('characters.tools.die_title'),
      description: <DiceRollResult />,
      placement: 'bottomLeft',
    })
  }

  return (
    <Modal
      open={open}
      onCancel={onClose}
      title={t('characters.map.gathering_dialog_title')}
      footer={
        <Spacing orientation='horizontal' size='small'>
          <Button type='link' onClick={handleRollDie}>
            {t('characters.tools.die_action')}
          </Button>
        </Spacing>
      }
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
