const FormContainer = ({ children, maxWidth = 'max-w-md' }) => {
  return (
    <div className={`mx-auto w-full ${maxWidth} px-4 py-8 sm:py-12`}>
      <div className='border border-[#E5E5E5] bg-white p-6 sm:p-8'>
        {children}
      </div>
    </div>
  );
};

export default FormContainer;
