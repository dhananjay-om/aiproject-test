import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useUpdateSettings } from '@/api/settings';
import { errorMessage } from '@/api/client';
import { useUIStore } from '@/stores/uiStore';
import { Button } from '@/components/ui/Button';
import { Field, Input, Select } from '@/components/ui/Input';
import type { Settings, Theme } from '@/types';

type Values = {
  defaultTheme: Theme;
  brandColor: string;
  postsPerPage: number;
};

export function AppearanceTab({ settings }: { settings: Settings }) {
  const update = useUpdateSettings();
  const setTheme = useUIStore((s) => s.setTheme);
  const { register, handleSubmit } = useForm<Values>({
    defaultValues: {
      defaultTheme: settings.appearance.defaultTheme,
      brandColor: settings.appearance.brandColor,
      postsPerPage: settings.appearance.postsPerPage,
    },
  });

  const onSubmit = async (values: Values) => {
    try {
      await update.mutateAsync({
        appearance: {
          defaultTheme: values.defaultTheme,
          brandColor: values.brandColor,
          postsPerPage: Number(values.postsPerPage),
        },
      });
      setTheme(values.defaultTheme);
      toast.success('Appearance saved');
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Field label="Default theme">
        <Select {...register('defaultTheme')}>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </Select>
      </Field>
      <Field label="Brand color" hint="Hex color used as the primary accent.">
        <Input type="color" {...register('brandColor')} className="h-10 w-20 p-1" />
      </Field>
      <Field label="Posts per page">
        <Input type="number" min={1} max={100} {...register('postsPerPage')} />
      </Field>
      <div className="flex justify-end">
        <Button type="submit" loading={update.isPending}>
          Save changes
        </Button>
      </div>
    </form>
  );
}
