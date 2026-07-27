import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { businessInfoSchema } from '../../validation/authSchema';
import { Input } from '../common/Input';
import { Button } from '../common/Button';
import { UploadIcon } from '../../assets/icons/UploadIcon';

export const BusinessInformation = ({ defaultValues, onBack, onSubmit, loading }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(businessInfoSchema),
    defaultValues,
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
     <Input
        label="License"
        type="file"
        icon={UploadIcon}
        error={errors.license}
        {...register('license')}
      />
      <Input
        label="Phone Number"
        type="tel"
        error={errors.phone}
        {...register('phone')}
      />
      <Input
        label="Location"
        type="text"
        error={errors.location}
        {...register('location')}
      />
      <Input
        label="Shop Name"
        type="text"
        error={errors.shopName}
        {...register('shopName')}
      />
      <Input
        label="Shop Number"
        type="text"
        error={errors.shopNumber}
        {...register('shopNumber')}
      />
      <Input
        label="Shop Description"
        type="text"
        error={errors.shopDescription}
        {...register('shopDescription')}
      />

      <div className="button-row">
        <Button type="button" variant="secondary" onClick={onBack}>
          Back
        </Button>
        <Button type="submit" loading={loading}>
          Register
        </Button>
      </div>
    </form>
  );
};