import type { ReactNode } from 'react';
import { MoonIcon, SunIcon } from '../lib/react';
import { accentPresets, colorPresets, hasStroke, INK, STYLES, sizeOf, strokeOf, type Settings } from './settings';

interface Props {
  settings: Settings;
  onChange: (patch: Partial<Settings>) => void;
  onReset: () => void;
}

export function Range(props: {
  label: string;
  /** 値の後ろに付ける単位。既定値 `px` */
  unit?: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}) {
  const { label, unit = 'px', value, onChange, ...range } = props;
  return (
    <label className="field">
      <span className="field-head">
        {label}
        <output>{value}{unit}</output>
      </span>
      <input
        type="range"
        // <label> の名前は先にある <output> に付くため、つまみにも付ける
        aria-label={label}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        {...range}
      />
    </label>
  );
}

export function Segmented<T extends string>(props: {
  legend: string;
  name: string;
  value: T;
  options: { value: T; label: ReactNode }[];
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="field">
      <legend>{props.legend}</legend>
      <div className={props.options.length > 3 ? 'segmented is-wrapped' : 'segmented'}>
        {props.options.map((option) => (
          <label key={option.value}>
            <input
              type="radio"
              name={props.name}
              checked={props.value === option.value}
              onChange={() => props.onChange(option.value)}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function ColorField(props: {
  legend: string;
  name: string;
  value: string;
  fallback: string;
  presets: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  const custom = !props.presets.some((preset) => preset.value === props.value);
  return (
    <fieldset className="field">
      <legend>{props.legend}</legend>
      <div className="swatches">
        {props.presets.map((preset) => (
          <label key={preset.value} title={preset.label}>
            <input
              type="radio"
              name={props.name}
              aria-label={preset.label}
              checked={props.value === preset.value}
              onChange={() => props.onChange(preset.value)}
            />
            <span style={{ background: preset.value || 'var(--ink)' }} />
          </label>
        ))}
        <label title="自由に選ぶ" className={custom ? 'picker is-custom' : 'picker'}>
          <input
            type="color"
            aria-label={`${props.legend}を自由に選ぶ`}
            value={(props.value || props.fallback).toLowerCase()}
            onChange={(event) => props.onChange(event.target.value.toUpperCase())}
          />
        </label>
      </div>
    </fieldset>
  );
}

export function Controls({ settings, onChange, onReset }: Props) {
  return (
    <section className="controls" aria-label="見た目のカスタマイズ">
      <Segmented
        legend="スタイル"
        name="variant"
        value={settings.variant}
        options={STYLES}
        onChange={(variant) => onChange({ variant, strokeWidth: strokeOf(variant), size: sizeOf(variant, settings.size) })}
      />
      <Range
        label="サイズ"
        value={settings.size}
        min={16}
        max={64}
        step={settings.variant === 'retro' ? 16 : 1}
        onChange={(size) => onChange({ size })}
      />
      {hasStroke(settings.variant) && (
        <Range
          label="線幅"
          value={settings.strokeWidth}
          min={1}
          max={3}
          step={0.25}
          onChange={(strokeWidth) => onChange({ strokeWidth })}
        />
      )}
      <ColorField
        legend="線の色"
        name="color"
        value={settings.color}
        fallback={INK[settings.theme]}
        presets={colorPresets}
        onChange={(color) => onChange({ color })}
      />
      <ColorField
        legend="イラストのアクセント"
        name="accent"
        value={settings.accent}
        fallback={settings.accent}
        presets={accentPresets}
        onChange={(accent) => onChange({ accent })}
      />
      <Segmented
        legend="背景"
        name="theme"
        value={settings.theme}
        options={[
          { value: 'light', label: <><SunIcon size={16} /> ライト</> },
          { value: 'dark', label: <><MoonIcon size={16} /> ダーク</> },
        ]}
        onChange={(theme) => onChange({ theme })}
      />
      <button type="button" className="text-button" onClick={onReset}>
        初期設定に戻す
      </button>
    </section>
  );
}
