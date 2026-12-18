import { contacts } from "../../lib/contacts";
import Container from "../ui/Container";
import Section from "../ui/Section";
import ContactForm from "./ContactForm";

export default function ContactSection() {
  return (
    <Section>
      <Container className="grid gap-6 lg:grid-cols-2">
        <div>
          <h2 className="text-3xl font-bold text-text-dark">Контакты и заявка</h2>
          <p className="mt-4 text-text-secondary">
            Оставьте заявку — подготовим понятное КП под ваш участок, предложим
            2-3 варианта комплектации и сразу объясним, где можно оптимизировать
            бюджет без потери надежности.
          </p>
          <div className="mt-6 space-y-2 text-sm text-text-secondary">
            <p>{contacts.phone}</p>
            <p>{contacts.email}</p>
            <p>{contacts.address}</p>
          </div>
          <ul className="mt-5 grid gap-2 text-sm text-text-secondary">
            <li>• Работаем официально: договор, акты, гарантийные обязательства.</li>
            <li>• Подбираем технологию монтажа под реальные условия участка.</li>
            <li>• Фиксируем сроки и этапы работ до старта проекта.</li>
          </ul>
        </div>

        <ContactForm />
      </Container>
      <Container className="mt-6">
        <div className="rounded-2xl border border-border bg-background-light p-5">
          <h3 className="text-xl font-semibold text-text-dark">Карта зоны выезда</h3>
          <p className="mt-2 text-sm text-text-secondary">
            Работаем по Санкт-Петербургу и Ленинградской области, с приоритетным
            выездом в южные районы города и ближайшие направления по ЛО. На
            этапе звонка сразу подтверждаем доступность бригады по вашему адресу.
          </p>
          <div className="mt-4 overflow-hidden rounded-xl border border-border">
            <iframe
              src="https://yandex.ru/map-widget/v1/?um=constructor%3A68bd3789a780d3f7d5018ff143d573e7c7e125e6c2d7029c94d61137949b3fc9&source=constructor"
              width="100%"
              height="400"
              frameBorder="0"
              allowFullScreen
              title="Карта зоны выезда ZABORIO"
            />
          </div>
        </div>
      </Container>
    </Section>
  );
}
