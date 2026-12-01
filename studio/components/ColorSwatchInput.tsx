import {Button, Flex, Text} from '@sanity/ui'
import {set, unset, type StringInputProps} from 'sanity'
import {PALETTE} from '../schemaTypes/objects/palette'

/** Palette picker: one clickable swatch per colour; click the selected one again to clear it. */
export function ColorSwatchInput(props: StringInputProps) {
  const {value, onChange, readOnly} = props
  const selected = PALETTE.find((c) => c.value === value)
  return (
    <Flex gap={2} wrap="wrap" align="center">
      {PALETTE.map((c) => {
        const active = c.value === value
        return (
          <Button
              key={c.value}
              title={c.title}
            mode="bleed"
              padding={0}
              disabled={readOnly}
              aria-label={c.title}
              aria-pressed={active}
              onClick={() => onChange(active ? unset() : set(c.value))}
              style={{
                width: 32,
                height: 32,
                borderRadius: 6,
                background: c.hex,
                boxShadow: active ? '0 0 0 2px var(--card-bg-color), 0 0 0 4px var(--card-focus-ring-color)' : 'inset 0 0 0 1px rgba(0,0,0,.2)',
              }}
            />
        )
      })}
      <Text size={1} muted>{selected ? selected.title : 'Automaticky'}</Text>
    </Flex>
  )
}
