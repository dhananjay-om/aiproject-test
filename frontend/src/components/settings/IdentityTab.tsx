import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useUpdateSettings } from '@/api/settings';
import { errorMessage } from '@/api/client';
import { Button } from '@/components/ui/Button';
import { Field, Input, Textarea } from '@/components/ui/Input';
import type { Settings } from '@/types';

type Values = {
  siteName: string;
  tagline: string;
  description: string;
};

export function IdentityTab({ settings }: { settings: Settings }) {
  const update = useUpdateSettings();
  const { register, handleSubmit } = useForm<Values>({
    defaultValues: {
      siteName: settings.identity.siteName,
      tagline: settings.identity.tagline,
      description: settings.identity.description,
    },
  });

  const onSubmit = async (values: Values) => {
    try {
      await update.mutateAsync({ identity: values });
      toast.success('Site identity saved');
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Field label="Site name" required>
        <Input {...register('siteName')} />
      </Field>
      <Field label="Tagline">
        <Input {...register('tagline')} placeholder="A short, catchy line" />
      </Field>
      <Field label="Description">
        <Textarea {...register('description')} rows={3} />
      </Field>
      <div className="flex justify-end">
        <Button type="submit" loading={update.isPending}>
          Save changes
        </Button>
      </div>
    </form>
  );
}
