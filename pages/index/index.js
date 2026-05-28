// 存储 key
const STORAGE_KEY = 'calendar_notes'

Page({
  data: {
    // 当前年月
    year: 0,
    month: 0,
    // 今天
    today: '',
    // 星期中文名
    weekdays: ['日', '一', '二', '三', '四', '五', '六'],
    // 日期数组
    days: [],
    // 选中的日期字符串 (YYYY-MM-DD)
    selectedDate: '',
    // 选中日期的显示文字
    selectedDateLabel: '',
    // 当前选中日期的笔记
    currentNotes: [],
    // 所有笔记 { '2026-05-29': [{ id, text, time, done }] }
    allNotes: {},
    // 弹窗
    showModal: false,
    noteText: '',
    noteTime: '',
    // 编辑索引
    editIndex: -1,
  },

  onLoad() {
    const now = new Date()
    const year = now.getFullYear()
    const month = now.getMonth() + 1
    const todayStr = this.dateStr(now)

    // 加载存储
    const stored = wx.getStorageSync(STORAGE_KEY) || {}
    const allNotes = {}
    // 兼容旧结构
    if (typeof stored === 'object' && !Array.isArray(stored)) {
      Object.assign(allNotes, stored)
    }

    this.setData({
      year,
      month,
      today: todayStr,
      selectedDate: todayStr,
      allNotes,
    }, () => {
      this.buildDays()
      this.updateSelectedDateLabel()
      this.updateCurrentNotes()
    })
  },

  // ========== 日期工具 ==========

  dateStr(d) {
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${y}-${m}-${day}`
  },

  monthDays(y, m) {
    return new Date(y, m, 0).getDate()
  },

  firstWeekday(y, m) {
    return new Date(y, m - 1, 1).getDay()
  },

  // ========== 构建日期网格 ==========

  buildDays() {
    const { year, month, today, selectedDate } = this.data
    const totalDays = this.monthDays(year, month)
    const firstDay = this.firstWeekday(year, month)

    // 上月补齐
    const prevMonth = month === 1 ? 12 : month - 1
    const prevYear = month === 1 ? year - 1 : year
    const prevTotal = this.monthDays(prevYear, prevMonth)

    const days = []

    // 上月尾部
    for (let i = firstDay - 1; i >= 0; i--) {
      const day = prevTotal - i
      const dateStr = `${prevYear}-${String(prevMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`
      days.push({
        day,
        dateStr,
        isOtherMonth: true,
        isToday: dateStr === today,
        isSelected: dateStr === selectedDate,
        hasNote: !!this.data.allNotes[dateStr] && this.data.allNotes[dateStr].length > 0,
      })
    }

    // 本月
    for (let d = 1; d <= totalDays; d++) {
      const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`
      days.push({
        day: d,
        dateStr,
        isOtherMonth: false,
        isToday: dateStr === today,
        isSelected: dateStr === selectedDate,
        hasNote: !!this.data.allNotes[dateStr] && this.data.allNotes[dateStr].length > 0,
      })
    }

    // 下月补齐（6 行 7 列 = 42 格）
    const remaining = 42 - days.length
    const nextMonth = month === 12 ? 1 : month + 1
    const nextYear = month === 12 ? year + 1 : year
    for (let d = 1; d <= remaining; d++) {
      const dateStr = `${nextYear}-${String(nextMonth).padStart(2, '0')}-${String(d).padStart(2, '0')}`
      days.push({
        day: d,
        dateStr,
        isOtherMonth: true,
        isToday: dateStr === today,
        isSelected: dateStr === selectedDate,
        hasNote: !!this.data.allNotes[dateStr] && this.data.allNotes[dateStr].length > 0,
      })
    }

    this.setData({ days })
  },

  // ========== 月份切换 ==========

  prevMonth() {
    let { year, month } = this.data
    if (month === 1) { year--; month = 12 }
    else { month-- }
    this.setData({ year, month }, () => {
      this.buildDays()
    })
  },

  nextMonth() {
    let { year, month } = this.data
    if (month === 12) { year++; month = 1 }
    else { month++ }
    this.setData({ year, month }, () => {
      this.buildDays()
    })
  },

  goToday() {
    const d = new Date()
    const year = d.getFullYear()
    const month = d.getMonth() + 1
    const todayStr = this.dateStr(d)
    this.setData({ year, month, selectedDate: todayStr }, () => {
      this.buildDays()
      this.updateSelectedDateLabel()
      this.updateCurrentNotes()
    })
  },

  // ========== 选择日期 ==========

  onDayTap(e) {
    const dateStr = e.currentTarget.dataset.date
    if (!dateStr) return
    this.setData({ selectedDate: dateStr }, () => {
      this.buildDays()
      this.updateSelectedDateLabel()
      this.updateCurrentNotes()
    })
  },

  // ========== 选中日期标签 ==========

  updateSelectedDateLabel() {
    const s = this.data.selectedDate
    if (!s) return
    const d = new Date(s + 'T00:00:00')
    const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
    const parts = s.split('-')
    const label = `${parseInt(parts[1])}月${parseInt(parts[2])}日 ${weekdays[d.getDay()]}`
    this.setData({ selectedDateLabel: label })
  },

  // ========== 笔记数据操作 ==========

  updateCurrentNotes() {
    const { allNotes, selectedDate } = this.data
    const notes = allNotes[selectedDate] || []
    this.setData({ currentNotes: notes })
    // 同步更新小红点
    this.buildDays()
    this.saveAllNotes()
  },

  saveAllNotes() {
    wx.setStorageSync(STORAGE_KEY, this.data.allNotes)
  },

  // ========== 添加 / 编辑笔记 ==========

  showAddNote() {
    this.setData({
      showModal: true,
      noteText: '',
      noteTime: '',
      editIndex: -1,
    })
  },

  hideModal() {
    this.setData({ showModal: false })
  },

  onNoteInput(e) {
    this.setData({ noteText: e.detail.value })
  },

  onTimeChange(e) {
    this.setData({ noteTime: e.detail.value })
  },

  confirmAdd() {
    const { noteText, allNotes, selectedDate, editIndex } = this.data
    const text = noteText.trim()
    if (!text) return

    const notes = allNotes[selectedDate] || []
    const note = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      text,
      time: this.data.noteTime || '',
      done: false,
    }
    notes.push(note)
    allNotes[selectedDate] = notes

    this.setData({
      allNotes,
      showModal: false,
      noteText: '',
      noteTime: '',
      editIndex: -1,
    }, () => {
      this.updateCurrentNotes()
    })
  },

  // ========== 完成/未完成切换 ==========

  toggleDone(e) {
    const index = e.currentTarget.dataset.index
    const { allNotes, selectedDate } = this.data
    const notes = allNotes[selectedDate] || []
    if (!notes[index]) return
    notes[index].done = !notes[index].done
    allNotes[selectedDate] = notes
    this.setData({ allNotes }, () => {
      this.updateCurrentNotes()
    })
  },

  // ========== 删除笔记 ==========

  deleteNote(e) {
    const index = e.currentTarget.dataset.index
    const { allNotes, selectedDate } = this.data
    const notes = allNotes[selectedDate] || []
    if (!notes[index]) return
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这条记录吗？',
      success: (res) => {
        if (res.confirm) {
          notes.splice(index, 1)
          if (notes.length === 0) {
            delete allNotes[selectedDate]
          } else {
            allNotes[selectedDate] = notes
          }
          this.setData({ allNotes }, () => {
            this.updateCurrentNotes()
          })
        }
      }
    })
  },
})
