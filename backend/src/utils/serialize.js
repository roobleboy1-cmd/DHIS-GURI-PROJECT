import mongoose from 'mongoose';

export const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

export const toIdString = (val) => {
  if (!val) return null;
  if (typeof val === 'string') return val;
  if (val._id) return val._id.toString();
  return val.toString();
};

export const serializeUser = (u) => {
  if (!u) return null;
  return {
    id: toIdString(u._id || u.id),
    full_name: u.fullName,
    email: u.email,
    phone: u.phone || null,
    role: u.role,
    avatar_url: u.avatarUrl || null,
    is_active: u.isActive,
    created_at: u.createdAt,
    updated_at: u.updatedAt,
  };
};

export const serializeEngineerProfile = (ep) => {
  if (!ep) return null;
  const user = ep.userId && typeof ep.userId === 'object' && ep.userId.email ? ep.userId : null;
  return {
    id: toIdString(ep._id || ep.id),
    user_id: user ? toIdString(user._id) : toIdString(ep.userId),
    license_number: ep.licenseNumber || null,
    specialization: ep.specialization || null,
    experience_years: ep.experienceYears ?? 0,
    bio: ep.bio || null,
    company_name: ep.companyName || null,
    rating: Number(ep.rating ?? 0),
    total_reviews: ep.totalReviews ?? 0,
    is_verified: Boolean(ep.isVerified),
    created_at: ep.createdAt,
    updated_at: ep.updatedAt,
    ...(user && {
      full_name: user.fullName,
      email: user.email,
      phone: user.phone || null,
      avatar_url: user.avatarUrl || null,
      is_active: user.isActive,
    }),
  };
};

export const serializeContractorProfile = (cp) => {
  if (!cp) return null;
  const user = cp.userId && typeof cp.userId === 'object' && cp.userId.email ? cp.userId : null;
  return {
    id: toIdString(cp._id || cp.id),
    user_id: user ? toIdString(user._id) : toIdString(cp.userId),
    company_name: cp.companyName || null,
    license_number: cp.licenseNumber || null,
    specialization: cp.specialization || null,
    experience_years: cp.experienceYears ?? 0,
    service_areas: cp.serviceAreas || [],
    bio: cp.bio || null,
    rating: Number(cp.rating ?? 0),
    total_reviews: cp.totalReviews ?? 0,
    is_verified: Boolean(cp.isVerified),
    created_at: cp.createdAt,
    updated_at: cp.updatedAt,
    ...(user && {
      full_name: user.fullName,
      email: user.email,
      phone: user.phone || null,
      avatar_url: user.avatarUrl || null,
      is_active: user.isActive,
    }),
  };
};

export const serializeWorkerProfile = (wp) => {
  if (!wp) return null;
  const user = wp.userId && typeof wp.userId === 'object' && wp.userId.email ? wp.userId : null;
  const sup = wp.supervisorId && typeof wp.supervisorId === 'object' && wp.supervisorId.fullName ? wp.supervisorId : null;
  return {
    id: toIdString(wp._id || wp.id),
    user_id: user ? toIdString(user._id) : toIdString(wp.userId),
    engineer_id: sup ? toIdString(sup._id) : toIdString(wp.supervisorId),
    supervisor_id: sup ? toIdString(sup._id) : toIdString(wp.supervisorId),
    supervisor_name: sup ? sup.fullName : null,
    supervisor_role: sup ? sup.role : null,
    skill: wp.skill || null,
    experience_years: wp.experienceYears ?? 0,
    daily_rate: Number(wp.dailyRate ?? 0),
    availability_status: wp.availabilityStatus || 'available',
    created_at: wp.createdAt,
    updated_at: wp.updatedAt,
    ...(user && {
      full_name: user.fullName,
      email: user.email,
      phone: user.phone || null,
      avatar_url: user.avatarUrl || null,
      is_active: user.isActive,
    }),
  };
};

export const serializeHouse = (h) => {
  if (!h) return null;
  const creator = h.createdBy && typeof h.createdBy === 'object' && h.createdBy.fullName ? h.createdBy : null;
  return {
    id: toIdString(h._id || h.id),
    title: h.title,
    description: h.description || null,
    location: h.location || null,
    bedrooms: h.bedrooms ?? 0,
    bathrooms: h.bathrooms ?? 0,
    area_sqm: Number(h.areaSqm ?? 0),
    price: Number(h.price ?? 0),
    image_url: h.imageUrl || null,
    status: h.status || 'available',
    featured: Boolean(h.featured),
    created_by: creator ? toIdString(creator._id) : toIdString(h.createdBy),
    created_by_name: creator ? creator.fullName : null,
    created_at: h.createdAt,
    updated_at: h.updatedAt,
  };
};

export const serializeDesign = (d) => {
  if (!d) return null;
  const house = d.houseId && typeof d.houseId === 'object' && d.houseId.title ? d.houseId : null;
  const creator = d.createdBy && typeof d.createdBy === 'object' && d.createdBy.fullName ? d.createdBy : null;
  return {
    id: toIdString(d._id || d.id),
    house_id: house ? toIdString(house._id) : toIdString(d.houseId),
    house_title: house ? house.title : null,
    title: d.title,
    description: d.description || null,
    design_type: d.designType || null,
    image_url: d.imageUrl || null,
    file_url: d.fileUrl || null,
    estimated_cost: Number(d.estimatedCost ?? 0),
    created_by: creator ? toIdString(creator._id) : toIdString(d.createdBy),
    created_by_name: creator ? creator.fullName : null,
    created_at: d.createdAt,
    updated_at: d.updatedAt,
  };
};

export const serializeRequest = (r) => {
  if (!r) return null;
  const client = r.clientId && typeof r.clientId === 'object' && r.clientId.fullName ? r.clientId : null;
  const eng = r.engineerId && typeof r.engineerId === 'object' && r.engineerId.fullName ? r.engineerId : null;
  const con = r.contractorId && typeof r.contractorId === 'object' && r.contractorId.fullName ? r.contractorId : null;
  const house = r.houseId && typeof r.houseId === 'object' && r.houseId.title ? r.houseId : null;
  return {
    id: toIdString(r._id || r.id),
    client_id: client ? toIdString(client._id) : toIdString(r.clientId),
    client_name: client ? client.fullName : null,
    client_email: client ? client.email : null,
    client_phone: client ? client.phone : null,
    house_id: house ? toIdString(house._id) : toIdString(r.houseId),
    house_title: house ? house.title : null,
    engineer_id: eng ? toIdString(eng._id) : toIdString(r.engineerId),
    engineer_name: eng ? eng.fullName : null,
    contractor_id: con ? toIdString(con._id) : toIdString(r.contractorId),
    contractor_name: con ? con.fullName : null,
    description: r.description || null,
    budget: Number(r.budget ?? 0),
    location: r.location || null,
    status: r.status || 'pending',
    admin_notes: r.adminNotes || null,
    created_at: r.createdAt,
    updated_at: r.updatedAt,
  };
};

export const serializeProject = (p) => {
  if (!p) return null;
  const client = p.clientId && typeof p.clientId === 'object' && p.clientId.fullName ? p.clientId : null;
  const eng = p.engineerId && typeof p.engineerId === 'object' && p.engineerId.fullName ? p.engineerId : null;
  const con = p.contractorId && typeof p.contractorId === 'object' && p.contractorId.fullName ? p.contractorId : null;
  return {
    id: toIdString(p._id || p.id),
    request_id: toIdString(p.requestId),
    client_id: client ? toIdString(client._id) : toIdString(p.clientId),
    client_name: client ? client.fullName : null,
    client_email: client ? client.email : null,
    client_phone: client ? client.phone : null,
    client_avatar: client ? client.avatarUrl : null,
    engineer_id: eng ? toIdString(eng._id) : toIdString(p.engineerId),
    engineer_name: eng ? eng.fullName : null,
    engineer_email: eng ? eng.email : null,
    engineer_phone: eng ? eng.phone : null,
    engineer_avatar: eng ? eng.avatarUrl : null,
    contractor_id: con ? toIdString(con._id) : toIdString(p.contractorId),
    contractor_name: con ? con.fullName : null,
    contractor_email: con ? con.email : null,
    contractor_phone: con ? con.phone : null,
    title: p.title,
    description: p.description || null,
    location: p.location || null,
    budget: Number(p.budget ?? 0),
    start_date: p.startDate || null,
    estimated_end_date: p.estimatedEndDate || null,
    actual_end_date: p.actualEndDate || null,
    status: p.status || 'planning',
    progress_percentage: p.progressPercentage ?? 0,
    created_at: p.createdAt,
    updated_at: p.updatedAt,
  };
};

export const serializeProgress = (pp) => {
  if (!pp) return null;
  const updater = pp.updatedBy && typeof pp.updatedBy === 'object' && pp.updatedBy.fullName ? pp.updatedBy : null;
  const proj = pp.projectId && typeof pp.projectId === 'object' && pp.projectId.title ? pp.projectId : null;
  return {
    id: toIdString(pp._id || pp.id),
    project_id: proj ? toIdString(proj._id) : toIdString(pp.projectId),
    project_title: proj ? proj.title : null,
    updated_by: updater ? toIdString(updater._id) : toIdString(pp.updatedBy),
    updated_by_name: updater ? updater.fullName : null,
    updated_by_role: updater ? updater.role : null,
    title: pp.title,
    description: pp.description || null,
    progress_percentage: pp.progressPercentage ?? null,
    image_url: pp.imageUrl || null,
    expense_amount: Number(pp.expenseAmount ?? 0),
    expense_category: pp.expenseCategory || null,
    created_at: pp.createdAt,
  };
};

export const serializeDocument = (pd) => {
  if (!pd) return null;
  const uploader = pd.uploadedBy && typeof pd.uploadedBy === 'object' && pd.uploadedBy.fullName ? pd.uploadedBy : null;
  return {
    id: toIdString(pd._id || pd.id),
    project_id: toIdString(pd.projectId),
    uploaded_by: uploader ? toIdString(uploader._id) : toIdString(pd.uploadedBy),
    uploaded_by_name: uploader ? uploader.fullName : null,
    title: pd.title,
    document_type: pd.documentType || null,
    file_url: pd.fileUrl || null,
    description: pd.description || null,
    is_public: Boolean(pd.isPublic),
    created_at: pd.createdAt,
  };
};

export const serializePayment = (py) => {
  if (!py) return null;
  const client = py.clientId && typeof py.clientId === 'object' && py.clientId.fullName ? py.clientId : null;
  const proj = py.projectId && typeof py.projectId === 'object' && py.projectId.title ? py.projectId : null;
  return {
    id: toIdString(py._id || py.id),
    project_id: proj ? toIdString(proj._id) : toIdString(py.projectId),
    project_title: proj ? proj.title : null,
    client_id: client ? toIdString(client._id) : toIdString(py.clientId),
    client_name: client ? client.fullName : null,
    client_email: client ? client.email : null,
    amount: Number(py.amount ?? 0),
    payment_method: py.paymentMethod || null,
    status: py.status || 'pending',
    reference_number: py.referenceNumber || null,
    description: py.description || null,
    gateway_configured: Boolean(py.gatewayConfigured),
    paid_at: py.paidAt || null,
    created_at: py.createdAt,
  };
};

export const serializeNotification = (n) => {
  if (!n) return null;
  return {
    id: toIdString(n._id || n.id),
    user_id: toIdString(n.userId),
    title: n.title,
    message: n.message,
    type: n.type || 'info',
    is_read: Boolean(n.isRead),
    reference_id: n.referenceId || null,
    reference_type: n.referenceType || null,
    created_at: n.createdAt,
  };
};

export const serializeReview = (r) => {
  if (!r) return null;
  const reviewer = r.reviewerId && typeof r.reviewerId === 'object' && r.reviewerId.fullName ? r.reviewerId : null;
  const reviewee = r.revieweeId && typeof r.revieweeId === 'object' && r.revieweeId.fullName ? r.revieweeId : null;
  const proj = r.projectId && typeof r.projectId === 'object' && r.projectId.title ? r.projectId : null;
  return {
    id: toIdString(r._id || r.id),
    project_id: proj ? toIdString(proj._id) : toIdString(r.projectId),
    project_title: proj ? proj.title : null,
    reviewer_id: reviewer ? toIdString(reviewer._id) : toIdString(r.reviewerId),
    reviewer_name: reviewer ? reviewer.fullName : null,
    reviewer_avatar: reviewer ? reviewer.avatarUrl : null,
    reviewee_id: reviewee ? toIdString(reviewee._id) : toIdString(r.revieweeId),
    reviewee_name: reviewee ? reviewee.fullName : null,
    rating: r.rating,
    comment: r.comment || null,
    created_at: r.createdAt,
    updated_at: r.updatedAt,
  };
};
