import './Brand.scss';

export default function Brand({ subtitle = 'Информационная система', large = false }) {
  return (
    <div className={large ? 'brand brand--large' : 'brand'}>
      <span className="brand__logo" aria-hidden="true">АД</span>
      <div>
        <strong>Абрау-Дюрсо</strong>
        <p>{subtitle}</p>
      </div>
    </div>
  );
}
