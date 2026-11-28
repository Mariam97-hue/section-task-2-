import { useMemo, useState } from 'react';
import { GraduationCap } from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import SearchInput from '../../components/SearchInput';
import CourseCard from '../../components/CourseCard';
import EmptyState from '../../components/EmptyState';
import FilterTabs from '../../components/FilterTabs';
import { useAuth } from '../../hooks/useAuth';
import { useData } from '../../hooks/useData';
import { useToast } from '../../hooks/useToast';

export default function BrowseCourses() {
  const { currentUser } = useAuth();
  const { courses, enrollments, getAvailableSeats, requestEnrollment } = useData();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  // courseId -> status of this student's request (if any)
  const myStatusByCourse = useMemo(() => {
    const map = {};
    enrollments
      .filter((e) => e.studentId === currentUser.id)
      .forEach((e) => {
        map[e.courseId] = e.status;
      });
    return map;
  }, [enrollments, currentUser.id]);

  // Students only see active courses.
  const activeCourses = courses.filter((c) => c.status === 'active');
  const canRequest = (c) =>
    !['pending', 'approved'].includes(myStatusByCourse[c.id]) && getAvailableSeats(c.id) > 0;

  const filterTabs = [
    { value: 'all', label: 'All Courses', count: activeCourses.length },
    { value: 'available', label: 'Available to Join', count: activeCourses.filter(canRequest).length },
    { value: 'requested', label: 'Requested', count: activeCourses.filter((c) => myStatusByCourse[c.id]).length },
  ];

  const visibleCourses = activeCourses
    .filter((c) => {
      const query = search.trim().toLowerCase();
      return (
        !query ||
        c.name.toLowerCase().includes(query) ||
        c.instructor.toLowerCase().includes(query) ||
        c.description.toLowerCase().includes(query)
      );
    })
    .filter((c) => {
      if (filter === 'available') return canRequest(c);
      if (filter === 'requested') return Boolean(myStatusByCourse[c.id]);
      return true;
    });

  const handleEnroll = (course) => {
    const result = requestEnrollment(currentUser.id, course.id);
    showToast(result.message, result.ok ? 'success' : 'error');
  };

  return (
    <div className="page">
      <PageHeader title="Browse Courses" description="Explore available courses and request to enroll." />

      <div className="toolbar toolbar-plain">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search by course, instructor or topic..."
          label="Search courses"
        />
        <FilterTabs options={filterTabs} value={filter} onChange={setFilter} label="Filter courses" />
      </div>

      {visibleCourses.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={GraduationCap}
            title="No courses found"
            message="Try a different search term or filter."
            action={
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setSearch('');
                  setFilter('all');
                }}
              >
                Clear filters
              </button>
            }
          />
        </div>
      ) : (
        <div className="course-grid">
          {visibleCourses.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              availableSeats={getAvailableSeats(course.id)}
              enrollmentStatus={myStatusByCourse[course.id]}
              onEnroll={handleEnroll}
            />
          ))}
        </div>
      )}
    </div>
  );
}
