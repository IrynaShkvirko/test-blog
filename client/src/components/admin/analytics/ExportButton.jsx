import Button from '../../ui/Button'

function ExportButton({ onClick, loading = false, disabled = false }) {
  return (
    <Button size='sm' onClick={onClick} loading={loading} disabled={disabled}>
      Export CSV
    </Button>
  )
}

export default ExportButton
