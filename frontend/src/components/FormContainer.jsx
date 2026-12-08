const FormContainer = ({ children, maxWidth = 'max-w-md', className = '' }) => {
  return (
    <div className={`mx-auto w-full ${maxWidth} px-4 py-10 sm:py-14 ${className}`}>
      <div className='border border-[#E5E5E5] bg-white p-6 sm:p-10'>
        {children}
      </div>
    </div>
  );
};

export default FormContainer;
