import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { personalInfoSchema } from '../../validation/authSchema';
import { Input } from '../common/Input';
import { Select } from '../common/Select';
import { Button } from '../common/Button';

export const PersonalInformation = ({ defaultValues, onNext }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(personalInfoSchema),
    defaultValues,
  });

  return (
    <form onSubmit={handleSubmit(onNext)}>
      <Input
        label="Full name"
        type="text"
        error={errors.fullName}
        {...register('fullName')}
      />
      <Input
        label="Email"
        type="email"
        error={errors.email}
        {...register('email')}
      />
      <Input
        label="Password"
        type="password"
        error={errors.password}
        {...register('password')}
      />
      <Input
        label="Confirm Password"
        type="password"
        error={errors.confirmPassword}
        {...register('confirmPassword')}
      />
      <Select
        label="Gender"
        options={[
          { label: 'Male', value: 'Male' },
          { label: 'Female', value: 'Female' },
        ]}
        error={errors.gender}
        {...register('gender')}
      />

      <div style={{ marginTop: '1.5rem' }}>
        <Button type="submit">Next</Button>
      </div>
    </form>
  );
};