export function BrandLogo({ className = 'w-9 h-9' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Soft lavender aura */}
      <circle
        cx="24"
        cy="24"
        r="22"
        className="fill-[#F3EBF9] dark:fill-[#2B1D3E]"
      />
      {/* Open book left & right pages */}
      <path
        d="M10 18.5C10 17.4 10.9 16.5 12 16.5C16.2 16.5 20.5 17.9 24 20.4C27.5 17.9 31.8 16.5 36 16.5C37.1 16.5 38 17.4 38 18.5V33.2C38 34.1 37.2 34.8 36.3 34.6C32.4 33.9 28.2 34.8 24 37C19.8 34.8 15.6 33.9 11.7 34.6C10.8 34.8 10 34.1 10 33.2V18.5Z"
        className="fill-white dark:fill-[#1C1327] stroke-[#4A236E] dark:stroke-[#D9B8F5]"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {/* Book center spine */}
      <path
        d="M24 20.4V37"
        className="stroke-[#4A236E] dark:stroke-[#D9B8F5]"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Delicate feather quill */}
      <path
        d="M35.5 10.5C30.8 12.2 26.8 16.4 25.2 21.8L24 25.6L27.8 24.4C33.1 22.7 36.4 17.6 35.5 10.5Z"
        className="fill-[#E9D7F7] dark:fill-[#5E3785] stroke-[#4A236E] dark:stroke-[#E5CCFA]"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M24 25.6L32.8 14.2"
        className="stroke-[#4A236E] dark:stroke-[#F3EBF9]"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      {/* Small rose-pink heart above the open book */}
      <path
        d="M17.5 13.8C17.5 12.1 19 11 20.4 11.7C21 12 21.5 12.6 21.5 12.6C21.5 12.6 22 12 22.6 11.7C24 11 25.5 12.1 25.5 13.8C25.5 16 21.5 18.2 21.5 18.2C21.5 18.2 17.5 16 17.5 13.8Z"
        className="fill-[#D45084] dark:fill-[#F08AB2]"
      />
    </svg>
  );
}
