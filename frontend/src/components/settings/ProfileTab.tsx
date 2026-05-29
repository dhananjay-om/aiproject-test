import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { useMe, useUpdateProfile, useChangePassword } from '@/api/auth';
import { errorMessage } from '@/api/client';
import { Button } from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/Input';

const ProfileSchema = z.object({
  name: z.string().min(1, 'Name is required'),
});
type ProfileValues = z.infer<typeof ProfileSchema>;

const PasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z.string().min(8, 'At least 8 characters'),
    confirm: z.string(),
  })
  .refine((v) => v.newPassword === v.confirm, {
    message: 'Passwords do not match',
    path: ['confirm'],
  });
type PasswordValues = z.infer<typeof PasswordSchema>;

export function ProfileTab() {
  const me = useMe();
  const updateProfile = useUpdateProfile();
  const changePassword = useChangePassword();

  const profileForm = useForm<ProfileValues>({
    resolver: zodResolver(ProfileSchema),
    values: { name: me.data?.name ?? '' },
  });

  const passwordForm = useForm<PasswordValues>({ resolver: zodResolver(PasswordSchema) });

  const onSaveProfile = async (values: ProfileValues) => {
    try {
      await updateProfile.mutateAsync({ name: values.name });
      toast.success('Profile updated');
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const onChangePassword = async (values: PasswordValues) => {
    try {
      await changePassword.mutateAsync({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      toast.success('Password changed');
      passwordForm.reset();
    } catch (err) {
      toast.error(errorMessage(err, 'Could not change password'));
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={profileForm.handleSubmit(onSaveProfile)} className="space-y-4">
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Profile</h3>
        <Field label="Name" error={profileForm.formState.errors.name?.message} required>
          <Input {...profileForm.register('name')} />
        </Field>
        <Field label="Email" hint="Email cannot be changed.">
          <Input value={me.data?.email ?? ''} disabled />
        </Field>
        <div className="flex justify-end">
          <Button type="submit" loading={updateProfile.isPending}>
            Save profile
          </Button>
        </div>
      </form>

      <form
        onSubmit={passwordForm.handleSubmit(onChangePassword)}
        className="space-y-4 border-t border-gray-200 pt-6 dark:border-gray-800"
      >
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Change password</h3>
        <Field
          label="Current password"
          error={passwordForm.formState.errors.currentPassword?.message}
          required
        >
          <Input type="password" autoComplete="current-password" {...passwordForm.register('currentPassword')} />
        </Field>
        <Field
          label="New password"
          error={passwordForm.formState.errors.newPassword?.message}
          required
        >
          <Input type="password" autoComplete="new-password" {...passwordForm.register('newPassword')} />
        </Field>
        <Field
          label="Confirm new password"
          error={passwordForm.formState.errors.confirm?.message}
          required
        >
          <Input type="password" autoComplete="new-password" {...passwordForm.register('confirm')} />
        </Field>
        <div className="flex justify-end">
          <Button type="submit" loading={changePassword.isPending}>
            Change password
          </Button>
        </div>
      </form>
    </div>
  );
}
