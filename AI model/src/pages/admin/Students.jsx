import { useMemo, useState } from 'react';
import { Pencil, Plus, Trash2, Users } from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import SearchInput from '../../components/SearchInput';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import ConfirmDialog from '../../components/ConfirmDialog';
import StudentFormModal from '../../components/StudentFormModal';
import { useData } from '../../hooks/useData';
import { useToast } from '../../hooks/useToast';
import { formatDate, getInitials, getStudentEnrollmentStatus } from '../../utils/helpers';

const STATUS_OPTIONS = [
  { value: 'all', label: 'All statuses' },
  { value: 'enrolled', label: 'Enrolled' },
  { value: 'pending', label: 'Pending' },
  { value: 'not-enrolled', label: 'Not Enrolled' },
];

export default function Students() {
  const { students, enrollments, addStudent, updateStudent, deleteStudent } = useData();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [studentToDelete, setStudentToDelete] = useState(null);

  // Add enrollment info to each student for the table.
  const rows = useMemo(
    () =>
      students.map((student) => {
        const mine = enrollments.filter((e) => e.studentId === student.id);
        return {
          ...student,
          enrollmentStatus: getStudentEnrollmentStatus(student.id, enrollments),
          approvedCount: mine.filter((e) => e.status === 'approved').length,
          requestCount: mine.length,
        };
      }),
    [students, enrollments],
  );

  const filteredRows = useMemo(() => {
    const query = search.trim().toLowerCase();
    return rows
      .filter((s) => !query || s.name.toLowerCase().includes(query) || s.email.toLowerCase().includes(query))
      .filter((s) => statusFilter === 'all' || s.enrollmentStatus === statusFilter)
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [rows, search, statusFilter]);

  const openAddForm = () => {
    setEditingStudent(null);
    setIsFormOpen(true);
  };

  const openEditForm = (student) => {
    setEditingStudent(student);
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingStudent(null);
  };

  const handleSave = (values) => {
    if (editingStudent) {
      updateStudent(editingStudent.id, values);
      showToast(`${values.name.trim()} was updated successfully.`);
    } else {
      addStudent(values);
      showToast(`${values.name.trim()} was added successfully.`);
    }
    closeForm();
  };

  const handleDelete = () => {
    deleteStudent(studentToDelete.id);
    showToast(`${studentToDelete.name} was deleted.`);
    setStudentToDelete(null);
  };

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('all');
  };

  return (
    <div className="page">
      <PageHeader
        title="Students"
        description="Manage student accounts and track their enrollment status."
        actions={
          <button type="button" className="btn btn-primary" onClick={openAddForm}>
            <Plus size={18} /> Add Student
          </button>
        }
      />

      <section className="card">
        <div className="toolbar">
          <SearchInput value={search} onChange={setSearch} placeholder="Search by name or email..." label="Search students" />
          <select
            className="input select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by enrollment status"
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <p className="toolbar-count">
            {filteredRows.length} of {rows.length} students
          </p>
        </div>

        {filteredRows.length === 0 ? (
          <EmptyState
            icon={Users}
            title={rows.length === 0 ? 'No students yet' : 'No students match your filters'}
            message={rows.length === 0 ? 'Add your first student to get started.' : 'Try a different search or filter.'}
            action={
              rows.length === 0 ? (
                <button type="button" className="btn btn-primary" onClick={openAddForm}>
                  <Plus size={18} /> Add Student
                </button>
              ) : (
                <button type="button" className="btn btn-secondary" onClick={clearFilters}>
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
                  <th>Student</th>
                  <th>Phone</th>
                  <th>Enrollments</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRows.map((student) => (
                  <tr key={student.id}>
                    <td>
                      <div className="cell-user">
                        <div className="avatar avatar-sm">{getInitials(student.name)}</div>
                        <div>
                          <p className="cell-title">{student.name}</p>
                          <p className="cell-subtitle">{student.email}</p>
                        </div>
                      </div>
                    </td>
                    <td>{student.phone}</td>
                    <td>
                      <span className="cell-title">{student.approvedCount}</span>
                      <span className="muted"> approved · {student.requestCount} total</span>
                    </td>
                    <td>
                      <StatusBadge status={student.enrollmentStatus} />
                    </td>
                    <td className="muted">{formatDate(student.createdAt)}</td>
                    <td>
                      <div className="row-actions">
                        <button
                          type="button"
                          className="icon-btn"
                          onClick={() => openEditForm(student)}
                          aria-label={`Edit ${student.name}`}
                          title="Edit"
                        >
                          <Pencil size={17} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn icon-btn-danger"
                          onClick={() => setStudentToDelete(student)}
                          aria-label={`Delete ${student.name}`}
                          title="Delete"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <StudentFormModal isOpen={isFormOpen} onClose={closeForm} onSubmit={handleSave} student={editingStudent} />

      <ConfirmDialog
        isOpen={Boolean(studentToDelete)}
        title="Delete student?"
        message={
          studentToDelete
            ? `"${studentToDelete.name}" and all of their ${studentToDelete.requestCount} enrollment record(s) will be permanently removed.`
            : ''
        }
        confirmLabel="Delete Student"
        onConfirm={handleDelete}
        onCancel={() => setStudentToDelete(null)}
      />
    </div>
  );
}
