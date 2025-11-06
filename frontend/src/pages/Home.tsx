import MainLayout from '../layout/common/MainLayout';
import FileList from '../components/home/FileList';

const Home = () => {
  return (
    <MainLayout>
      <div className='flex h-full w-full'>
        <FileList />
      </div>
    </MainLayout>
  );
};

export default Home;
