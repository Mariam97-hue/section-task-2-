import { useMemo, useState } from 'react';
import { BookOpen, Pencil, Plus, Trash2 } from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import SearchInput from '../../components/SearchInput';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import ConfirmDialog from '../../components/ConfirmDialog';
import CourseFormModal from '../../components/CourseFormModal';
import FilterTabs from '../../components/FilterTabs';
import { useData } from '../../hooks/useData';
import { useToast } from '../../hooks/useToast';

export default function Courses() {
  const { courses, enrollments, getApprovedCount, getAvailableSeats, addCourse, updateCourse, deleteCourse } = useData();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [courseToDelete, setCourseToDelete] = useState(null);

  const filteredCourses = useMemo(() => {
    const query = search.trim().toLowerCase();
    return courses
      .filter(
        (c) =>
          !query ||
          c.name.toLowerCase().includes(query) ||
          c.instructor.toLowerCase().includes(query) ||
          c.description.toLowerCase().includes(query),
      )
      .filter((c) => statusFilter === 'all' || c.status === statusFilter);
  }, [courses, search, statusFilter]);

  const statusTabs = [
    { value: 'all', label: 'All', count: courses.length },
    { value: 'active', label: 'Active', count: courses.filter((c) => c.status === 'active').length },
    { value: 'inactive', label: 'Inactive', count: courses.filter((c) => c.status === 'inactive').length },
  ];

  const openAddForm = () => {
    setEditingCourse(null);
    setIsFormOpen(true);
  };

  const openEditForm = (course) => {
    setEditingCourse(course);
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingCourse(null);
  };

  const handleSave = (values) => {
    if (editingCourse) {
      updateCourse(editingCourse.id, values);
      showToast(`"${values.name.trim()}" was updated successfully.`);
    } else {
      addCourse(values);
      showToast(`"${values.name.trim()}" was added successfully.`);
    }
    closeForm();
  };

  const handleDelete = () => {
    deleteCourse(courseToDelete.id);
    showToast(`"${courseToDelete.name}" was deleted.`);
    setCourseToDelete(null);
  };

  const deleteEnrollmentCount = courseToDelete
    ? enrollments.filter((e) => e.courseId === courseToDelete.id).length
    : 0;

  return (
    <div className="page">
      <PageHeader
        title="Courses"
        description="Create, update and manage the courses students can enroll in."
        actions={
          <button type="button" className="btn btn-primary" onClick={openAddForm}>
            <Plus size={18} /> Add Course
          </button>
        }
      />

      <section className="card">
        <div className="toolbar">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search by course, instructor or description..."
            label="Search courses"
          />
          <FilterTabs options={statusTabs} value={statusFilter} onChange={setStatusFilter} label="Filter by status" />
        </div>

        {filteredCourses.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title={courses.length === 0 ? 'No courses yet' : 'No courses match your filters'}
            message={courses.length === 0 ? 'Add your first course to get started.' : 'Try a different search or filter.'}
            action={
              courses.length === 0 ? (
                <button type="button" className="btn btn-primary" onClick={openAddForm}>
                  <Plus size={18} /> Add Course
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setSearch('');
                    setStatusFilter('all');
                  }}
                >
                  Clear filters
                </button>
              )
            }
          />
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Course</th>
                  <th>Instructor</th>
                  <th>Duration</th>
                  <th>Available Seats</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCourses.map((course) => {
                  const available = getAvailableSeats(course.id);
                  return (
                    <tr key={course.id}>
                      <td className="cell-wide">
                        <p className="cell-title">{course.name}</p>
                        <p className="cell-subtitle line-clamp">{course.description}</p>
                      </td>
                      <td>{course.instructor}</td>
                      <td>{course.duration}</td>
                      <td>
                        <span className={`cell-title ${available === 0 ? 'text-danger' : ''}`}>{available}</span>
                        <span className="muted"> / {course.seats}</span>
                        <p className="cell-subtitle">{getApprovedCount(course.id)} enrolled</p>
                      </td>
                      <td>
                        <StatusBadge status={course.status} />
                      </td>
                      <td>
                        <div className="row-actions">
                          <button
                            type="button"
                            className="icon-btn"
                            onClick={() => openEditForm(course)}
                            aria-label={`Edit ${course.name}`}
                            title="Edit"
                          >
                            <Pencil size={17} />
                          </button>
                          <button
                            type="button"
                            className="icon-btn icon-btn-danger"
                            onClick={() => setCourseToDelete(course)}
                            aria-label={`Delete ${course.name}`}
                            title="Delete"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <CourseFormModal isOpen={isFormOpen} onClose={closeForm} onSubmit={handleSave} course={editingCourse} />

      <ConfirmDialog
        isOpen={Boolean(courseToDelete)}
        title="Delete course?"
        message={
          courseToDelete
            ? `"${courseToDelete.name}" and its ${deleteEnrollmentCount} enrollment record(s) will be permanently removed.`
            : ''
        }
        confirmLabel="Delete Course"
        onConfirm={handleDelete}
        onCancel={() => setCourseToDelete(null)}
      />
    </div>
  );
}
