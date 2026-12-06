'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  Building2,
  Palette,
  Package,
  Truck,
  CheckCircle,
  ArrowRight,
  ArrowLeft,
  Upload,
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { companies, media } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { ColorPicker } from '@/components/ui/color-picker';
import { FileUpload } from '@/components/ui/file-upload';
import { cn } from '@/lib/utils';
import type { Company } from '@/lib/types';

type WizardStep = {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
};

const steps: WizardStep[] = [
  {
    id: 'company',
    title: 'Company Details',
    description: 'Basic information about your business',
    icon: Building2,
  },
  {
    id: 'branding',
    title: 'Branding',
    description: 'Logo and brand colors',
    icon: Palette,
  },
  {
    id: 'products',
    title: 'Products',
    description: 'Add your first products',
    icon: Package,
  },
  {
    id: 'shipping',
    title: 'Shipping',
    description: 'Configure delivery options',
    icon: Truck,
  },
  {
    id: 'complete',
    title: 'All Done!',
    description: 'Your store is ready',
    icon: CheckCircle,
  },
];

const layouts = [
  { id: 'modern', name: 'Modern', description: 'Clean and minimal design' },
  { id: 'classic', name: 'Classic', description: 'Traditional ecommerce layout' },
  { id: 'minimal', name: 'Minimal', description: 'Focus on products' },
  { id: 'bold', name: 'Bold', description: 'Eye-catching and colorful' },
];

export default function WizardPage() {
  const router = useRouter();
  const { company, refreshCompany, setCompany } = useAuth();
  const [currentStep, setCurrentStep] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: company?.name || '',
    description: company?.description || '',
    email: company?.email || '',
    phone: company?.phone || '',
    website: company?.website || '',
    address_street: company?.address_street || '',
    address_suburb: company?.address_suburb || '',
    address_city: company?.address_city || '',
    address_province: company?.address_province || '',
    address_postal_code: company?.address_postal_code || '',
    brand_color: company?.brand_color || '#3B82F6',
    layout: 'modern',
  });

  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(company?.logo_url || null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleLogoSelect = useCallback((file: File) => {
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  }, []);

  const handleLogoRemove = useCallback(() => {
    setLogoFile(null);
    setLogoPreview(null);
  }, []);

  const saveCompanyDetails = async () => {
    if (!company?.id) return;
    setIsLoading(true);
    setError(null);

    try {
      let logoUrl = company.logo_url;
      if (logoFile) {
        const uploadedMedia = await media.upload(logoFile);
        logoUrl = uploadedMedia.file_url;
      }

      const updatedCompany = await companies.update(company.id, {
        ...formData,
        logo_url: logoUrl,
      } as Partial<Company>);

      setCompany(updatedCompany);
    } catch (err) {
      setError('Failed to save company details. Please try again.');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const nextStep = async () => {
    setError(null);

    try {
      if (currentStep === 0 || currentStep === 1) {
        await saveCompanyDetails();
      }
      setCurrentStep((prev) => Math.min(prev + 1, steps.length - 1));
    } catch {
      // Error already set in saveCompanyDetails
    }
  };

  const prevStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 0));
  };

  const finishWizard = () => {
    router.push('/dashboard');
  };

  const renderStepContent = () => {
    switch (steps[currentStep].id) {
      case 'company':
        return (
          <div className="space-y-6">
            <Input
              name="name"
              label="Company Name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Your Business Name"
              required
            />

            <Textarea
              name="description"
              label="Description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Tell customers about your business..."
              rows={3}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                type="email"
                name="email"
                label="Contact Email"
                value={formData.email}
                onChange={handleChange}
                placeholder="contact@example.com"
              />
              <Input
                type="tel"
                name="phone"
                label="Phone Number"
                value={formData.phone}
                onChange={handleChange}
                placeholder="+27 12 345 6789"
              />
            </div>

            <Input
              name="website"
              label="Website (optional)"
              value={formData.website}
              onChange={handleChange}
              placeholder="https://www.example.com"
            />

            <div className="border-t pt-4">
              <h3 className="mb-4 font-medium text-gray-900">Business Address</h3>
              <div className="space-y-4">
                <Input
                  name="address_street"
                  label="Street Address"
                  value={formData.address_street}
                  onChange={handleChange}
                  placeholder="123 Main Street"
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    name="address_suburb"
                    label="Suburb"
                    value={formData.address_suburb}
                    onChange={handleChange}
                    placeholder="Sandton"
                  />
                  <Input
                    name="address_city"
                    label="City"
                    value={formData.address_city}
                    onChange={handleChange}
                    placeholder="Johannesburg"
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    name="address_province"
                    label="Province"
                    value={formData.address_province}
                    onChange={handleChange}
                    placeholder="Gauteng"
                  />
                  <Input
                    name="address_postal_code"
                    label="Postal Code"
                    value={formData.address_postal_code}
                    onChange={handleChange}
                    placeholder="2196"
                  />
                </div>
              </div>
            </div>
          </div>
        );

      case 'branding':
        return (
          <div className="space-y-6">
            <FileUpload
              label="Logo"
              accept="image/*"
              onFileSelect={handleLogoSelect}
              preview={logoPreview}
              onRemove={handleLogoRemove}
            />

            <ColorPicker
              label="Brand Color"
              value={formData.brand_color}
              onChange={(color) => setFormData((prev) => ({ ...prev, brand_color: color }))}
            />

            <div>
              <label className="mb-3 block text-sm font-medium text-gray-700">
                Store Layout
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                {layouts.map((layout) => (
                  <button
                    key={layout.id}
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, layout: layout.id }))}
                    className={cn(
                      'rounded-lg border-2 p-4 text-left transition-colors',
                      formData.layout === layout.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    )}
                  >
                    <p className="font-medium text-gray-900">{layout.name}</p>
                    <p className="mt-1 text-sm text-gray-500">{layout.description}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-lg bg-gray-50 p-4">
              <h4 className="mb-2 font-medium text-gray-900">Preview</h4>
              <div className="flex items-center gap-4">
                {logoPreview ? (
                  <img
                    src={logoPreview}
                    alt="Logo preview"
                    className="h-16 w-16 rounded-lg object-cover"
                  />
                ) : (
                  <div
                    className="flex h-16 w-16 items-center justify-center rounded-lg text-2xl font-bold text-white"
                    style={{ backgroundColor: formData.brand_color }}
                  >
                    {formData.name.charAt(0) || 'S'}
                  </div>
                )}
                <div>
                  <p className="font-semibold" style={{ color: formData.brand_color }}>
                    {formData.name || 'Your Store Name'}
                  </p>
                  <p className="text-sm text-gray-500">{layouts.find(l => l.id === formData.layout)?.name} layout</p>
                </div>
              </div>
            </div>
          </div>
        );

      case 'products':
        return (
          <div className="space-y-6">
            <div className="rounded-lg border-2 border-dashed border-gray-300 p-8 text-center">
              <div className="mb-4 flex justify-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
                  <Package className="h-8 w-8 text-gray-400" />
                </div>
              </div>
              <h3 className="text-lg font-medium text-gray-900">Add Your Products</h3>
              <p className="mt-2 text-gray-500">
                You can add products now or skip this step and add them later from your dashboard.
              </p>
              <div className="mt-6 flex justify-center gap-3">
                <Button variant="outline">
                  <Upload className="mr-2 h-4 w-4" />
                  Import CSV
                </Button>
                <Button>Add Product Manually</Button>
              </div>
            </div>

            <div className="rounded-lg bg-blue-50 p-4">
              <p className="text-sm text-blue-800">
                <strong>Tip:</strong> You can always add products later from your dashboard.
                The backend supports products with images, pricing, inventory tracking, and more.
              </p>
            </div>
          </div>
        );

      case 'shipping':
        return (
          <div className="space-y-6">
            <div className="rounded-lg border border-gray-200 p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-100">
                  <Truck className="h-6 w-6 text-green-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">The Courier Guy</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Integrated shipping with real-time quotes and tracking.
                  </p>
                  <p className="mt-2 text-sm text-green-600">
                    Already configured on your backend
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-gray-200 p-6">
              <h4 className="mb-4 font-medium text-gray-900">Delivery Options</h4>
              <div className="space-y-3">
                {['Standard Delivery', 'Express Delivery', 'PUDO Pickup Points', 'Collect In-Store'].map(
                  (option) => (
                    <label key={option} className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        defaultChecked
                        className="h-4 w-4 rounded border-gray-300 text-blue-600"
                      />
                      <span className="text-gray-700">{option}</span>
                    </label>
                  )
                )}
              </div>
            </div>

            <div className="rounded-lg bg-yellow-50 p-4">
              <p className="text-sm text-yellow-800">
                <strong>Note:</strong> Courier Guy API credentials are configured in your backend.
                Contact support if you need to update them.
              </p>
            </div>
          </div>
        );

      case 'complete':
        return (
          <div className="text-center py-8">
            <div className="mb-6 flex justify-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
                <CheckCircle className="h-10 w-10 text-green-600" />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-gray-900">Your store is ready!</h2>
            <p className="mt-2 text-gray-600">
              You&apos;ve completed the basic setup. You can now start adding products and
              sharing your store.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <Card>
                <CardContent className="py-6 text-center">
                  <Package className="mx-auto mb-3 h-8 w-8 text-blue-600" />
                  <h3 className="font-medium text-gray-900">Add Products</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Start listing your products for sale
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="py-6 text-center">
                  <Share2 className="mx-auto mb-3 h-8 w-8 text-green-600" />
                  <h3 className="font-medium text-gray-900">Share Your Store</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Post to social media and reach customers
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Website Builder Wizard</h1>
        <p className="mt-1 text-gray-600">
          Let&apos;s set up your online store step by step.
        </p>
      </div>

      <div className="mb-8">
        <div className="flex items-center justify-between">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const isActive = index === currentStep;
            const isCompleted = index < currentStep;

            return (
              <div key={step.id} className="flex flex-1 items-center">
                <div className="flex flex-col items-center">
                  <div
                    className={cn(
                      'flex h-10 w-10 items-center justify-center rounded-full border-2 transition-colors',
                      isActive
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : isCompleted
                        ? 'border-green-500 bg-green-500 text-white'
                        : 'border-gray-300 bg-white text-gray-400'
                    )}
                  >
                    {isCompleted ? (
                      <CheckCircle className="h-5 w-5" />
                    ) : (
                      <Icon className="h-5 w-5" />
                    )}
                  </div>
                  <span
                    className={cn(
                      'mt-2 hidden text-xs font-medium sm:block',
                      isActive ? 'text-blue-600' : isCompleted ? 'text-green-600' : 'text-gray-500'
                    )}
                  >
                    {step.title}
                  </span>
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={cn(
                      'mx-2 h-0.5 flex-1',
                      index < currentStep ? 'bg-green-500' : 'bg-gray-200'
                    )}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      <Card>
        <CardContent className="py-6">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-900">{steps[currentStep].title}</h2>
            <p className="mt-1 text-gray-500">{steps[currentStep].description}</p>
          </div>

          {error && (
            <div className="mb-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {renderStepContent()}

          <div className="mt-8 flex items-center justify-between border-t pt-6">
            <Button
              variant="outline"
              onClick={prevStep}
              disabled={currentStep === 0 || isLoading}
              className={currentStep === 0 ? 'invisible' : ''}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Button>

            {currentStep === steps.length - 1 ? (
              <Button onClick={finishWizard}>Go to Dashboard</Button>
            ) : (
              <Button onClick={nextStep} isLoading={isLoading}>
                {currentStep === steps.length - 2 ? 'Finish Setup' : 'Next Step'}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function Share2(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <line x1="8.59" x2="15.42" y1="13.51" y2="17.49" />
      <line x1="15.41" x2="8.59" y1="6.51" y2="10.49" />
    </svg>
  );
}
