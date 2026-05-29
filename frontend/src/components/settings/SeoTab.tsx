import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useUpdateSettings } from '@/api/settings';
import { errorMessage } from '@/api/client';
import { Button } from '@/components/ui/Button';
import { Field, Input, Textarea } from '@/components/ui/Input';
import type { Settings } from '@/types';

type Values = {
  metaTitle: string;
  metaDescription: string;
  twitter: string;
  facebook: string;
  instagram: string;
  linkedin: string;
};

export function SeoTab({ settings }: { settings: Settings }) {
  const update = useUpdateSettings();
  const { register, handleSubmit } = useForm<Values>({
    defaultValues: {
      metaTitle: settings.seo.metaTitle,
      metaDescription: settings.seo.metaDescription,
      twitter: settings.seo.social.twitter,
      facebook: settings.seo.social.facebook,
      instagram: settings.seo.social.instagram,
      linkedin: settings.seo.social.linkedin,
    },
  });

  const onSubmit = async (values: Values) => {
    try {
      await update.mutateAsync({
        seo: {
          metaTitle: values.metaTitle,
          metaDescription: values.metaDescription,
          social: {
            twitter: values.twitter,
            facebook: values.facebook,
            instagram: values.instagram,
            linkedin: values.linkedin,
          },
        },
      });
      toast.success('SEO settings saved');
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Field label="Default meta title">
        <Input {...register('metaTitle')} />
      </Field>
      <Field label="Default meta description">
        <Textarea {...register('metaDescription')} rows={2} />
      </Field>

      <h3 className="pt-2 text-sm font-semibold text-gray-700 dark:text-gray-300">Social links</h3>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Twitter / X">
          <Input {...register('twitter')} placeholder="https://x.com/…" />
        </Field>
        <Field label="Facebook">
          <Input {...register('facebook')} placeholder="https://facebook.com/…" />
        </Field>
        <Field label="Instagram">
          <Input {...register('instagram')} placeholder="https://instagram.com/…" />
        </Field>
        <Field label="LinkedIn">
          <Input {...register('linkedin')} placeholder="https://linkedin.com/…" />
        </Field>
      </div>

      <div className="flex justify-end">
        <Button type="submit" loading={update.isPending}>
          Save changes
        </Button>
      </div>
    </form>
  );
}
