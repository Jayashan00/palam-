'use client';

import { Check } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useI18n } from '../i18n';
import { Button, Field, Input, Select, Textarea } from '../ui';

export function ContactForm() {
  const { d } = useI18n();
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', topic: d.contact.topics[0], message: '' });
  const [touched, setTouched] = useState(false);

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email);
  const valid = form.name.trim() && emailOk && form.message.trim();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (valid) setSent(true);
  };

  if (sent) {
    return (
      <div className="flex flex-col items-start rounded-3xl border border-line bg-surface p-8">
        <span className="grid size-14 place-items-center rounded-full bg-brand-soft text-brand-strong">
          <Check className="size-7" strokeWidth={3} />
        </span>
        <h2 className="mt-5 text-2xl">{d.contact.sent}</h2>
        <p className="mt-2 text-[17px] text-muted">{d.contact.sentBody}</p>
        <Button
          variant="outline"
          className="mt-6"
          onClick={() => {
            setSent(false);
            setTouched(false);
            setForm({ ...form, message: '' });
          }}
        >
          {d.contact.another}
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5 rounded-3xl border border-line bg-surface p-6 md:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={d.contact.name} error={touched && !form.name.trim() && d.common.required}>
          <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="name" />
        </Field>
        <Field label={d.contact.email} error={touched && !emailOk && d.common.invalidEmail}>
          <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="email" />
        </Field>
      </div>
      <Field label={d.contact.topic}>
        <Select value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })}>
          {d.contact.topics.map((topic) => (
            <option key={topic}>{topic}</option>
          ))}
        </Select>
      </Field>
      <Field label={d.contact.message} error={touched && !form.message.trim() && d.common.required}>
        <Textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} rows={6} />
      </Field>
      <Button type="submit" size="lg">
        {d.contact.send}
      </Button>
    </form>
  );
}
